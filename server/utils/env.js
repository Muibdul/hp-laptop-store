const REQUIRED = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL", "PAYSTACK_SECRET_KEY"];

export const checkEnv = () => {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(", ")}`);
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 32) {
    console.warn("Warning: JWT_SECRET is short. Use a random string of at least 32 characters.");
  }
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    console.warn("Note: Cloudinary keys are not set, so admin image uploads will be disabled.");
  }
};