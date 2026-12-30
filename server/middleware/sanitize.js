const hasOperator = (value) => {
  if (Array.isArray(value)) return value.some(hasOperator);
  if (value && typeof value === "object") {
    return Object.entries(value).some(
      ([key, inner]) => key.startsWith("$") || key.includes(".") || hasOperator(inner)
    );
  }
  return false;
};

export const blockOperators = (req, res, next) => {
  if (hasOperator(req.body) || hasOperator(req.query) || hasOperator(req.params)) {
    return res.status(400).json({ message: "Invalid request" });
  }
  next();
};