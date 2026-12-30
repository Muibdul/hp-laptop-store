export const getErrorMessage = (err, fallback = "Something went wrong. Please try again.") =>
  err?.response?.data?.message ||
  (err?.request ? "Can't reach the server. Check your connection." : fallback);