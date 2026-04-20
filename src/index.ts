import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import "dotenv/config";

import { verifySignature } from "./signature.js";
import { handleWebhookEvent } from "./webhook-handler.js";
import type { WebhookPayload } from "./types.js";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const APP_SECRET = process.env.APP_SECRET;

if (!VERIFY_TOKEN) {
  console.error("Missing VERIFY_TOKEN environment variable");
  process.exit(1);
}

if (!APP_SECRET) {
  console.error("Missing APP_SECRET environment variable");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Server setup
// ---------------------------------------------------------------------------

const app = Fastify({
  logger: {
    transport:
      process.env.NODE_ENV !== "production"
        ? { target: "pino-pretty", options: { translateTime: "HH:MM:ss" } }
        : undefined,
  },
});

await app.register(cors);
await app.register(helmet);

// We need the raw body for signature verification.
// Fastify v5 provides request.rawBody when addContentTypeParser is used.
app.addContentTypeParser(
  "application/json",
  { parseAs: "buffer" },
  (_req, body, done) => {
    try {
      done(null, JSON.parse(body.toString()));
    } catch (err) {
      done(err as Error, undefined);
    }
  },
);

// ---------------------------------------------------------------------------
// GET /webhook — Verification endpoint
// ---------------------------------------------------------------------------

app.get<{
  Querystring: {
    "hub.mode"?: string;
    "hub.verify_token"?: string;
    "hub.challenge"?: string;
  };
}>("/webhook", async (request, reply) => {
  const mode = request.query["hub.mode"];
  const token = request.query["hub.verify_token"];
  const challenge = request.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    request.log.info("Webhook verified successfully");
    return reply.code(200).send(challenge);
  }

  request.log.warn("Webhook verification failed — token mismatch");
  return reply.code(403).send("Forbidden");
});

// ---------------------------------------------------------------------------
// POST /webhook — Incoming events
// ---------------------------------------------------------------------------

app.post("/webhook", async (request, reply) => {
  // Validate signature
  const signature = request.headers["x-hub-signature-256"] as
    | string
    | undefined;
  const rawBody = (request as any).rawBody ?? JSON.stringify(request.body);

  if (!verifySignature(rawBody, signature, APP_SECRET)) {
    request.log.warn("Invalid signature — rejecting request");
    return reply.code(401).send("Invalid signature");
  }

  const payload = request.body as WebhookPayload;

  // Meta expects a 200 response quickly; process asynchronously if needed.
  handleWebhookEvent(payload, request.log);

  return reply.code(200).send("EVENT_RECEIVED");
});

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------

app.get("/health", async () => ({ status: "ok" }));

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

try {
  await app.listen({ port: PORT, host: HOST });
  app.log.info(`Server listening on http://${HOST}:${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
