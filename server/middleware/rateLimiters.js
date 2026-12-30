import rateLimit from "express-rate-limit";

const limiter = (windowMs, limit, message, extra = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message },
    ...extra,
  });

const MINUTES = 60 * 1000;

// Everything under /api
export const apiLimiter = limiter(15 * MINUTES, 600, "Too many requests. Please slow down and try again shortly.");

// Only FAILED logins count, so normal users are never locked out by logging in
export const loginLimiter = limiter(15 * MINUTES, 10, "Too many login attempts. Please wait 15 minutes and try again.", {
  skipSuccessfulRequests: true,
});

export const registerLimiter = limiter(60 * MINUTES, 10, "Too many sign-ups from this connection. Please try again later.");

export const orderLimiter = limiter(60 * MINUTES, 30, "Too many order attempts. Please try again later.");