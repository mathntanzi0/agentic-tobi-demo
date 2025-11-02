from datetime import datetime

mock_balances = {
    "27821234567": {
        "airtime_balance": 85.75,
        "data_balance_gb": 2.5,
        "sms_balance": 150,
        "wallet_balance": 540.00,  # VodaPay wallet
        "loyalty_tier": "Red VIP"
    },
    "27827654321": {
        "airtime_balance": 12.40,
        "data_balance_gb": 0.3,
        "sms_balance": 20,
        "wallet_balance": 80.00,
        "loyalty_tier": "Silver"
    },
    "27823334444": {
        "airtime_balance": 310.90,
        "data_balance_gb": 5.8,
        "sms_balance": 600,
        "wallet_balance": 1200.00,
        "loyalty_tier": "Platinum Elite"
    },
    "27811112222": {
        "airtime_balance": 45.20,
        "data_balance_gb": 1.2,
        "sms_balance": 80,
        "wallet_balance": 320.00,
        "loyalty_tier": "Gold"
    },
    "27855556666": {
        "airtime_balance": 178.60,
        "data_balance_gb": 3.7,
        "sms_balance": 280,
        "wallet_balance": 750.00,
        "loyalty_tier": "Red VIP"
    },
    "27899998888": {
        "airtime_balance": 92.35,
        "data_balance_gb": 0.8,
        "sms_balance": 45,
        "wallet_balance": 185.00,
        "loyalty_tier": "Bronze"
    }
}

mock_offers = [
    # Core mobile bundles
    {"offerId": 1, "category": "Data", "name": "1GB Anytime Bundle", "price": 29, "campaign": "Open Market"},
    {"offerId": 2, "category": "Data", "name": "10GB Night Owl Bundle", "price": 99, "campaign": "Open Market"},
    {"offerId": 3, "category": "Airtime", "name": "R20 Airtime Top-Up", "price": 20, "campaign": "Open Market"},
    {"offerId": 4, "category": "Voice", "name": "250 Min TalkMore Package", "price": 149, "campaign": "Open Market"},
    
    # Summer Campaign Offers
    {"offerId": 5, "category": "Data", "name": "Summer Splash 5GB Weekend Bundle", "price": 75, "campaign": "Summer", "description": "Valid Fri-Sun only, expires end of February"},
    {"offerId": 6, "category": "Data", "name": "Summer Vibes 20GB Monthly", "price": 199, "campaign": "Summer", "description": "30-day validity, bonus 2GB social media"},
    
    # Just4You Personalized Offers
    {"offerId": 7, "category": "Data", "name": "Just4You Data Saver 3GB", "price": 45, "campaign": "Just4You", "description": "Personalized offer based on your usage patterns"},
    {"offerId": 8, "category": "Voice", "name": "Just4You 500 Min + 1GB Combo", "price": 120, "campaign": "Just4You", "description": "Tailored bundle for frequent callers"},
    
    # Smart Connect Campaign
    {"offerId": 9, "category": "Data", "name": "Smart Connect 50GB Power Bundle", "price": 399, "campaign": "Smart Connect", "description": "Includes 5G access and WiFi hotspot sharing"}
]

mock_beneficiaries = {
    "27821234567": [
        {"msisdn": "27827654321", "name": "Siyanda Ndlovu", "nickname": "Siyanda"},
        {"msisdn": "27823334444", "name": "Lerato Dlamini", "nickname": "Lerato"}
    ],
    "27827654321": [
        {"msisdn": "27821234567", "name": "Thabo Mokoena", "nickname": "Thabo"},
        {"msisdn": "27823334444", "name": "Lerato Dlamini", "nickname": "Mentor"}
    ],
    "27823334444": [
        {"msisdn": "27821234567", "name": "Thabo Mokoena", "nickname": "Family"}
    ],
    "27811112222": [
        {"msisdn": "27821234567", "name": "Thabo Mokoena", "nickname": "Boss"},
        {"msisdn": "27855556666", "name": "Nomsa Khumalo", "nickname": "Mom"}
    ],
    "27855556666": [
        {"msisdn": "27811112222", "name": "Sipho Mthembu", "nickname": "Son"},
        {"msisdn": "27899998888", "name": "Zanele Dube", "nickname": "Sister"}
    ],
    "27899998888": [
        {"msisdn": "27855556666", "name": "Nomsa Khumalo", "nickname": "Big Sis"}
    ]
}

mock_accounts = {
    "27821234567": {
        "name": "Thabo Mokoena",
        "email": "thabo.mokoena@vodamail.co.za",
        "id_number": "8802155409082",
        "msisdn": "27821234567",
        "profile_image": "https://api.multiavatar.com/thabo_mokoena.svg",
        "linked_products": ["Red VIP", "VodaPay Wallet", "NanoLoan Express"],
        "recent_activity": [
            {"type": "payment", "amount": 120, "to": "27823334444", "description": "Sent to Lerato"},
            {"type": "airtime", "amount": 29, "description": "Bought 1GB Data Bundle"},
        ]
    },
    "27827654321": {
        "name": "Siyanda Ndlovu",
        "email": "siyanda.ndlovu@vodamail.co.za",
        "id_number": "9608145031085",
        "msisdn": "27827654321",
        "profile_image": "https://api.multiavatar.com/siyanda_ndlovu.svg",
        "linked_products": ["Silver", "Airtime Advance", "Device Insurance Lite"],
        "recent_activity": [
            {"type": "loan", "amount": 200, "description": "NanoLoan repayment"},
            {"type": "reward", "amount": 15, "description": "Earned Vodabucks from VodaSpin"}
        ]
    },
    "27823334444": {
        "name": "Lerato Dlamini",
        "email": "lerato.dlamini@vodamail.co.za",
        "id_number": "9011025801084",
        "msisdn": "27823334444",
        "profile_image": "https://api.multiavatar.com/lerato_dlamini.svg",
        "linked_products": ["Platinum Elite", "VodaPay Vault", "Device Insurance Premium"],
        "recent_activity": [
            {"type": "topup", "amount": 500, "description": "Wallet recharge via card"},
            {"type": "received", "amount": 120, "from": "27821234567", "description": "Received from Thabo"}
        ]
    },
    "27811112222": {
        "name": "Sipho Mthembu",
        "email": "sipho.mthembu@vodamail.co.za",
        "id_number": "8905123456789",
        "msisdn": "27811112222",
        "profile_image": "https://api.multiavatar.com/sipho_mthembu.svg",
        "linked_products": ["Gold", "VodaPay Wallet"],
        "recent_activity": [
            {"type": "bundle", "amount": 29, "description": "Bought 1GB Data Bundle"},
            {"type": "payment", "amount": 50, "to": "27855556666", "description": "Sent to Mom"}
        ]
    },
    "27855556666": {
        "name": "Nomsa Khumalo",
        "email": "nomsa.khumalo@vodamail.co.za",
        "id_number": "7803145678901",
        "msisdn": "27855556666",
        "profile_image": "https://api.multiavatar.com/nomsa_khumalo.svg",
        "linked_products": ["Red VIP", "VodaPay Vault", "Device Insurance Lite"],
        "recent_activity": [
            {"type": "received", "amount": 50, "from": "27811112222", "description": "Received from Sipho"},
            {"type": "airtime", "amount": 20, "description": "R20 Airtime Top-Up"}
        ]
    },
    "27899998888": {
        "name": "Zanele Dube",
        "email": "zanele.dube@vodamail.co.za",
        "id_number": "9512089876543",
        "msisdn": "27899998888",
        "profile_image": "https://api.multiavatar.com/zanele_dube.svg",
        "linked_products": ["Bronze", "Airtime Advance"],
        "recent_activity": [
            {"type": "bundle", "amount": 99, "description": "Bought 10GB Night Owl Bundle"},
            {"type": "loan", "amount": 100, "description": "Airtime Advance R20"}
        ]
    }
}

def record_activity(msisdn: str, action: str, amount: float, target: str = None):
    """Append a transaction record to a customer's recent activity."""
    if msisdn in mock_accounts:
        mock_accounts[msisdn]["recent_activity"].insert(0, {
            "timestamp": datetime.now().isoformat(timespec="seconds"),
            "action": action,
            "amount": amount,
            "target": target,
        })
        mock_accounts[msisdn]["recent_activity"] = mock_accounts[msisdn]["recent_activity"][:10]