import { createFileRouterApp } from "@mastrojs/mastro/server";
import { FastResponse, serve } from "srvx";

export const app = createFileRouterApp();

if (import.meta.main) {
  globalThis.Response = FastResponse;
  serve({ fetch: app.createHandler(), port: 8000 });
}
