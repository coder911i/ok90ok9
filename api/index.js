import { createApp } from "../server.js";
let cachedApp = null;
let initPromise = null;
async function getApp() {
  if (cachedApp) return cachedApp;
  if (!initPromise) {
    initPromise = createApp({ attachVite: false, syncHostinger: false }).then(({ app }) => {
      cachedApp = app;
      return app;
    }).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
}
export {
  handler as default
};
