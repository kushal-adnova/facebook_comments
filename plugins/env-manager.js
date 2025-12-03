import dotenv from "dotenv";
dotenv.config();

export default class EnvManager {
  static initialize() {
    console.log("Initializing environment variables...");

    this.env = process.env.ENV?.trim() || "dev";
    this.mongoConnUrl = process.env.MONGO_CONN_URL;
    this.facebookToken = process.env.FACEBOOK_ACCESS_TOKEN;

    if (!this.mongoConnUrl) {
      console.error("❌ MONGO_CONN_URL is missing in .env");
      process.exit(1);
    }

    if (!this.facebookToken) {
      console.error("❌ FACEBOOK_ACCESS_TOKEN is missing in .env");
      process.exit(1);
    }

    console.log("Environment initialized =", this.env);
  }

  static getEnv() {
    return this.env;
  }

  static getMongoConnURL() {
    return this.mongoConnUrl;
  }

  static getFacebookToken() {
    return this.facebookToken;
  }
}
