import api from "../api/axios";

// Asks the server to start a Paystack payment, then sends the customer there
export async function startPayment(orderId) {
  const { data } = await api.post(`/orders/${orderId}/pay`);
  window.location.assign(data.authorizationUrl);
}