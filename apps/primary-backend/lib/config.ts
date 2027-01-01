import "dotenv/config";

if (!process.env.JWT_PASSWORD) {
  throw new Error("JWT_PASSWORD environment variable is not set");
}

const _config = {
  JWT_PASSWORD: process.env.JWT_PASSWORD,
  PORT: process.env.PORT || 3000,
  DATABASE_URL: process.env.DATABASE_URL,
};

export const config = Object.freeze(_config);
