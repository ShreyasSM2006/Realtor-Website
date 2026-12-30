import "dotenv/config";
import app from "./app.js";
import { env, validateRequiredEnv } from "./config/env.js";
import { getStorageMode } from "./services/storage.service.js";

validateRequiredEnv();

app.listen(env.PORT, () => {
  console.log(
    `SM Properties API running on port ${env.PORT} (env=${env.NODE_ENV}, storage=${getStorageMode()})`
  );
  console.log(`Allowed CORS origins: ${env.CORS_ORIGINS.join(", ")}`);
});
