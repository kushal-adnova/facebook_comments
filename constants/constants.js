export const APP_NAME = "facebook-comments-service";
export const APP_PORT = process.env.PORT || 8080;

// API
export const API_PREFIX = `/${APP_NAME}/api/v1`;

// Mongo
export const MONGO_DATABASE = "facebook_comments";

// Environments
export const Environment = {
  DEV: "dev",
  STAGING: "staging",
  PROD: "prod",
};

export const DEFAULT_ENV = Environment.DEV; 