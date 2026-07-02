import { env } from "@/infrastructure/config/env";
import { app } from "@/infrastructure/http/app";

export default {
  port: env.API_PORT,
  fetch: app.fetch,
};
