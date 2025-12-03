import EnvManager from "../plugins/env-manager";

export default class SecretsManagerProxy {
  static initialize() {
    console.log("Secrets loaded from .env");
  }

  static getMongoConnURL() {
    return EnvManager.getMongoConnURL();
  }

  static getFacebookAccessToken() {
    return EnvManager.getFacebookToken();
  }
}
