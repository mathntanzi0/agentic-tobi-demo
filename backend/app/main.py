# main.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional

from .mock_data import (
    mock_balances,
    mock_accounts,
    mock_offers,
    mock_beneficiaries,
    record_activity,
)

app = FastAPI(title="Agentic ToBi Backend", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Schemas ---

class WebhookMessage(BaseModel):
    message: str

class TransferRequest(BaseModel):
    sender: str
    receiver: str
    amount: float
    description: str = "Wallet transfer"

class AirtimeTransfer(BaseModel):
    sender: str
    receiver: str
    amount: float

class BundlePurchase(BaseModel):
    msisdn: str
    offer_id: int = Field(alias="offerId")

    model_config = ConfigDict(populate_by_name=True)


class Beneficiary(BaseModel):
    msisdn: str
    name: str
    nickname: Optional[str] = None


class BeneficiaryResponse(BaseModel):
    msisdn: str
    beneficiaries: List[Beneficiary]


class BeneficiaryAddRequest(BaseModel):
    msisdn: str
    beneficiary: Beneficiary

# --- Endpoints ---

@app.get("/balance")
async def get_balance(msisdn: str):
    """Return all balances and customer info for a given MSISDN."""
    user = mock_accounts.get(msisdn)
    balances = mock_balances.get(msisdn)

    if not user or not balances:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "msisdn": msisdn,
        "wallet_balance": balances["wallet_balance"],
        "airtime_balance": balances["airtime_balance"],
        "data_balance_gb": balances["data_balance_gb"],
    }



@app.post("/wallet/transfer")
async def transfer_wallet(req: TransferRequest):
    """Transfer funds between customer wallets."""
    sender_account = mock_accounts.get(req.sender)
    receiver_account = mock_accounts.get(req.receiver)
    sender_balances = mock_balances.get(req.sender)
    receiver_balances = mock_balances.get(req.receiver)

    if not sender_account or not receiver_account or not sender_balances or not receiver_balances:
        raise HTTPException(status_code=404, detail="One or both users not found")
    if sender_balances["wallet_balance"] < req.amount:
        raise HTTPException(status_code=400, detail="Insufficient funds")

    sender_balances["wallet_balance"] -= req.amount
    receiver_balances["wallet_balance"] += req.amount
    sender_account["wallet_balance"] = sender_balances["wallet_balance"]
    receiver_account["wallet_balance"] = receiver_balances["wallet_balance"]

    record_activity(req.sender, "sent_wallet", -req.amount, req.receiver)
    record_activity(req.receiver, "received_wallet", req.amount, req.sender)
    return {"message": f"Transferred R{req.amount} to {receiver_account['name']}"}


@app.post("/airtime/transfer")
async def transfer_airtime(req: AirtimeTransfer):
    """Transfer airtime between customers."""
    sender_account = mock_accounts.get(req.sender)
    receiver_account = mock_accounts.get(req.receiver)
    sender_balances = mock_balances.get(req.sender)
    receiver_balances = mock_balances.get(req.receiver)

    if not sender_account or not receiver_account or not sender_balances or not receiver_balances:
        raise HTTPException(status_code=404, detail="One or both users not found")
    if sender_balances["airtime_balance"] < req.amount:
        raise HTTPException(status_code=400, detail="Insufficient airtime")

    sender_balances["airtime_balance"] -= req.amount
    receiver_balances["airtime_balance"] += req.amount
    if "airtime_balance" in sender_account:
        sender_account["airtime_balance"] = sender_balances["airtime_balance"]
    if "airtime_balance" in receiver_account:
        receiver_account["airtime_balance"] = receiver_balances["airtime_balance"]

    record_activity(req.sender, "sent_airtime", -req.amount, req.receiver)
    record_activity(req.receiver, "received_airtime", req.amount, req.sender)
    return {"message": f"Airtime transfer of R{req.amount} to {receiver_account['name']} successful"}


@app.get("/offers")
async def get_offers(max_price: float = None):
    """Return all offers or filter by max price."""
    offers = mock_offers
    if max_price is not None:
        offers = [o for o in offers if o["price"] <= max_price]
    return {"offers": offers}


@app.get("/beneficiaries", response_model=BeneficiaryResponse)
async def get_beneficiaries(msisdn: str):
    """Return the saved beneficiaries for a customer."""
    user = mock_accounts.get(msisdn)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    beneficiaries = mock_beneficiaries.get(msisdn, [])
    return {"msisdn": msisdn, "beneficiaries": beneficiaries}


@app.post("/beneficiaries", response_model=BeneficiaryResponse, status_code=201)
async def add_beneficiary(payload: BeneficiaryAddRequest):
    """Add a beneficiary for a customer and return the updated list."""
    owner = mock_accounts.get(payload.msisdn)
    if not owner:
        raise HTTPException(status_code=404, detail="User not found")

    beneficiary_data = payload.beneficiary.model_dump()
    if beneficiary_data["msisdn"] == payload.msisdn:
        raise HTTPException(status_code=400, detail="Cannot add self as beneficiary")

    beneficiary_account = mock_accounts.get(beneficiary_data["msisdn"])
    if not beneficiary_account:
        raise HTTPException(status_code=404, detail="Beneficiary account not found")

    beneficiaries = mock_beneficiaries.setdefault(payload.msisdn, [])
    if any(b["msisdn"] == beneficiary_data["msisdn"] for b in beneficiaries):
        raise HTTPException(status_code=409, detail="Beneficiary already exists")

    beneficiaries.append({
        "msisdn": beneficiary_data["msisdn"],
        "name": beneficiary_data.get("name") or beneficiary_account.get("name", ""),
        "nickname": beneficiary_data.get("nickname"),
    })

    return {"msisdn": payload.msisdn, "beneficiaries": beneficiaries}


@app.post("/bundles/purchase")
async def purchase_bundle(req: BundlePurchase):
    """Purchase an offer using wallet funds."""
    user = mock_accounts.get(req.msisdn)
    balances = mock_balances.get(req.msisdn)
    offer = next((o for o in mock_offers if o["offerId"] == req.offer_id), None)
    if not user or not balances:
        raise HTTPException(status_code=404, detail="User not found")
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    if balances["wallet_balance"] < offer["price"]:
        raise HTTPException(status_code=400, detail="Insufficient funds")

    # Deduct money from wallet
    balances["wallet_balance"] -= offer["price"]
    user["wallet_balance"] = balances["wallet_balance"]
    
    # Add the bundle to customer's balance based on category
    if offer["category"] == "Data":
        # Extract GB amount from bundle name (e.g., "1GB" -> 1.0, "10GB" -> 10.0)
        import re
        gb_match = re.search(r'(\d+(?:\.\d+)?)GB', offer["name"])
        if gb_match:
            gb_amount = float(gb_match.group(1))
            balances["data_balance_gb"] += gb_amount
    elif offer["category"] == "Airtime":
        # Extract amount from bundle name (e.g., "R20" -> 20.0)
        import re
        amount_match = re.search(r'R(\d+(?:\.\d+)?)', offer["name"])
        if amount_match:
            airtime_amount = float(amount_match.group(1))
            balances["airtime_balance"] += airtime_amount
    elif offer["category"] == "Voice":
        # For voice bundles, we could add SMS balance or just log the purchase
        # For now, just record the activity
        pass
    
    record_activity(req.msisdn, "bundle_purchase", -offer["price"], offer["name"])
    return {"message": f"Purchased {offer['name']} for R{offer['price']}. New wallet balance: R{balances['wallet_balance']}, Data: {balances['data_balance_gb']}GB"}