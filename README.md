# WhatsApp Meta Cloud API — Webhook Template

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Fastify](https://img.shields.io/badge/Fastify-5.x-000000?logo=fastify&logoColor=white)](https://fastify.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Production-ready webhook handler for the **Meta WhatsApp Cloud API**. Clone, configure, and extend with your own business logic.

## Features

- Webhook verification (GET) and message handling (POST)
- HMAC-SHA256 signature validation for every incoming request
- Type-safe payload parsing with full TypeScript definitions
- Handles all message types: text, image, audio, video, document, location, contacts, interactive
- Status tracking: sent, delivered, read, failed
- Structured logging with Pino
- Security headers via Helmet
- CORS support
- Docker-ready with multi-stage build

## Quick Start

```bash
# 1. Clone the template
git clone https://github.com/your-username/whatsapp-meta-webhook-template.git
cd whatsapp-meta-webhook-template

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your Meta app credentials

# 4. Run in development
npm run dev

# 5. Build and run for production
npm run build
npm start
```

## Environment Variables

See [`.env.example`](./.env.example) for all available options:

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3000) |
| `VERIFY_TOKEN` | Token you define — must match the one configured in Meta webhook settings |
| `APP_SECRET` | Your Meta App Secret — used for HMAC-SHA256 signature validation |
| `HOST` | Bind address (default: 0.0.0.0) |

## Webhook Verification Flow

When you register your webhook URL in the Meta App Dashboard, Meta sends a verification request:

```
Meta ──GET──> /webhook?hub.mode=subscribe
                      &hub.verify_token=YOUR_TOKEN
                      &hub.challenge=CHALLENGE_STRING

  Server checks:
    hub.mode === "subscribe"  ──┐
    hub.verify_token matches  ──┤
                                ▼
                YES ──> respond 200 with hub.challenge
                NO  ──> respond 403 Forbidden
```

After verification, Meta sends POST requests with message payloads, each signed with your App Secret.

## Message Types Handled

| Type | Description |
|---|---|
| `text` | Plain text messages |
| `image` | Image attachments (JPEG, PNG) |
| `audio` | Audio messages and voice notes |
| `video` | Video attachments |
| `document` | Document files (PDF, etc.) |
| `location` | Shared locations (lat/lng) |
| `contacts` | Shared contact cards |
| `interactive` | Button replies and list selections |

## Security

- **Signature validation**: Every POST request is verified against the `X-Hub-Signature-256` header using HMAC-SHA256 with your App Secret.
- **Helmet**: Sets security-related HTTP headers.
- **CORS**: Configurable origin restrictions.

## Deploy with Docker

```bash
# Build the image
docker build -t whatsapp-webhook .

# Run the container
docker run -d \
  --name whatsapp-webhook \
  -p 3000:3000 \
  --env-file .env \
  whatsapp-webhook
```

## Project Structure

```
src/
  index.ts            — Fastify server, routes, startup
  webhook-handler.ts  — Message/status event dispatcher
  signature.ts        — HMAC-SHA256 signature validation
  types.ts            — TypeScript types for Meta webhook payloads
```

## Extending

Each message type handler in `webhook-handler.ts` has a placeholder comment. Replace the `console.log` calls with your business logic — save to a database, forward to an AI agent, send a reply via the Messages API, etc.

## License

[MIT](./LICENSE) — Copyright (c) 2026 AtendIA Tec

## Author

**Gabriel Tavares** — independent penetration tester and security researcher. Web, API and multi-tenant SaaS pentest: [gabrielsec.com](https://gabrielsec.com) · [AtendIA Tec](https://atendiatec.com.br)

Related writeup (in Portuguese): [HMAC sem timestamp ainda é replay attack](https://gabrielsec.com/writeups/webhook-hmac-replay.html)
