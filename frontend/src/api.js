import axios from "axios";

// When running inside Docker, use host.docker.internal to reach services on the host.
const BACKEND_URL = "http://localhost:8000";
const AGENT_URL = "http://localhost:5678";

// Generate a unique session ID when the module loads
const sessionId = Date.now().toString(36) + Math.random().toString(36).substr(2);
const msisdn = "27899998888";

export const sendToAgent = async (message) => {
  const response = await axios.post(`${AGENT_URL}/webhook/agent`, {
    message,
    msisdn,
    sessionId
  });
  return response.data;
};

export const sendSystemConfirmation = async (action, details) => {
  try {
    const systemMessage = `SYSTEM_CONFIRMATION: User completed ${action}. Details: ${JSON.stringify(details)}`;
    await axios.post(`${AGENT_URL}/webhook/agent`, {
      message: systemMessage,
      msisdn,
      sessionId,
      type: "system_confirmation"
    });
    // Silently ignore response
  } catch (error) {
    console.log('System confirmation failed (non-critical):', error.message);
  }
};

export const getBalance = async () => {
  const response = await axios.get(`${BACKEND_URL}/balance?msisdn=${msisdn}`);
  return response.data;
};

export const getBeneficiaries = async () => {
  const response = await axios.get(`${BACKEND_URL}/beneficiaries`, {
    params: { msisdn }
  });
  return response.data;
};

export const addBeneficiary = async (beneficiary, ownerMsisdn = msisdn) => {
  if (!beneficiary || typeof beneficiary !== "object") {
    throw new Error("Beneficiary details must be provided");
  }

  const payload = {
    msisdn: ownerMsisdn,
    beneficiary: {
      msisdn: beneficiary.msisdn,
      name: beneficiary.name ?? "",
      nickname: beneficiary.nickname ?? null,
    },
  };

  const response = await axios.post(`${BACKEND_URL}/beneficiaries`, payload);
  
  // Send silent system confirmation
  sendSystemConfirmation('add_beneficiary', {
    owner: ownerMsisdn,
    beneficiary: payload.beneficiary,
    status: 'completed'
  });
  
  return response.data;
};

export const transferWallet = async (receiver, amount) => {
  console.log('Calling transferWallet API:', { receiver, amount });
  const response = await axios.post(`${BACKEND_URL}/wallet/transfer`, {
    sender: msisdn,
    receiver,
    amount: parseFloat(amount)
  });
  console.log('transferWallet response:', response.data);
  
  // Send silent system confirmation
  sendSystemConfirmation('wallet_transfer', {
    sender: msisdn,
    receiver,
    amount: parseFloat(amount),
    status: 'completed'
  });
  
  return response.data;
};

export const transferAirtime = async (receiver, amount) => {
  console.log('Calling transferAirtime API:', { receiver, amount });
  const response = await axios.post(`${BACKEND_URL}/airtime/transfer`, {
    sender: msisdn,
    receiver,
    amount: parseFloat(amount)
  });
  console.log('transferAirtime response:', response.data);
  
  // Send silent system confirmation
  sendSystemConfirmation('airtime_transfer', {
    sender: msisdn,
    receiver,
    amount: parseFloat(amount),
    status: 'completed'
  });
  
  return response.data;
};

export const purchaseBundle = async (details) => {
  let payload = details;
  if (payload === undefined || payload === null) {
    throw new Error("Missing bundle purchase details");
  }

  if (typeof payload !== "object") {
    payload = { offerId: payload };
  }

  const { msisdn: overrideMsisdn, offerId, offer_id, ...rest } = payload;
  const resolvedOfferId = offerId ?? offer_id;
  if (resolvedOfferId === undefined) {
    throw new Error("Missing offerId for bundle purchase");
  }

  const targetMsisdn = overrideMsisdn ?? msisdn;
  const requestBody = {
    msisdn: targetMsisdn,
    offer_id: parseInt(resolvedOfferId, 10)
  };

  console.log('Calling purchaseBundle API:', { ...requestBody, extra: rest });
  const response = await axios.post(`${BACKEND_URL}/bundles/purchase`, requestBody);
  console.log('purchaseBundle response:', response.data);
  
  // Send silent system confirmation
  sendSystemConfirmation('bundle_purchase', {
    msisdn: targetMsisdn,
    offerId: resolvedOfferId,
    status: 'completed'
  });
  
  return response.data;
};
