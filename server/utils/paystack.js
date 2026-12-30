const BASE_URL = "https://api.paystack.co";

const call = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok || !body.status) {
    console.error("Paystack error:", res.status, body.message);
    const err = new Error("Payment provider error. Please try again.");
    err.statusCode = 502;
    throw err;
  }
  return body.data;
};

export const initializeTransaction = ({ email, amountKobo, reference, callbackUrl, metadata }) =>
  call("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email,
      amount: amountKobo,
      currency: "NGN",
      reference,
      callback_url: callbackUrl,
      metadata,
    }),
  });

export const verifyTransaction = (reference) =>
  call(`/transaction/verify/${encodeURIComponent(reference)}`);