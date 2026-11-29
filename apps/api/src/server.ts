import { createApp } from "./app";
import { loadConfig, type Config } from "./config";
import { createConsoleLogger } from "./logger";

/** Composition root: the only place that reads the environment and wires real adapters. */
const logger = createConsoleLogger();

let config: Config;
try {
  config = loadConfig();
} catch (err) {
  logger.error((err as Error).message);
  process.exit(1);
}

const app = createApp({ logger });
const server = app.listen(config.PORT, () => {
  logger.info(`API listening on port ${config.PORT}`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
