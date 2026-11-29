import { setupServer } from "msw/node";

/** The fake network for web tests. Each test adds the API responses it needs with `server.use(...)`. */
export const server = setupServer();
