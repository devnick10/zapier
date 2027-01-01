import "dotenv/config";

if (!process.env.JWT_PASSWORD) {
  throw new Error("JWT_PASSWORD environment variable is not set");
}

const _config = {
  JWT_PASSWORD: process.env.JWT_PASSWORD,
  PORT: process.env.PORT || 3000,
  DATABASE_URL: process.env.DATABASE_URL,
  ACCESS_ORIGIN: process.env.ACCESS_ORIGIN || "http://localhost:3000",
  NODE_ENV: process.env.NODE_ENV || "development",
};

export const config = Object.freeze(_config);
