import type { FastifyBaseLogger } from "fastify";
import type {
  WebhookPayload,
  Message,
  Status,
} from "./types.js";

// ---------------------------------------------------------------------------
// Main event dispatcher
// ---------------------------------------------------------------------------

export function handleWebhookEvent(
  payload: WebhookPayload,
  log: FastifyBaseLogger,
): void {
  if (payload.object !== "whatsapp_business_account") {
    log.warn({ object: payload.object }, "Unknown payload object — ignoring");
    return;
  }

  for (const entry of payload.entry) {
    for (const change of entry.changes) {
      const value = change.value;

      // Process incoming messages
      if (value.messages) {
        for (const message of value.messages) {
          handleMessage(message, value.metadata.phone_number_id, log);
        }
      }

      // Process status updates (sent, delivered, read, failed)
      if (value.statuses) {
        for (const status of value.statuses) {
          handleStatus(status, log);
        }
      }

      // Process errors
      if (value.errors) {
        for (const error of value.errors) {
          log.error(
            { code: error.code, title: error.title, message: error.message },
            "Webhook error received",
          );
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Message handler
// ---------------------------------------------------------------------------

function handleMessage(
  message: Message,
  phoneNumberId: string,
  log: FastifyBaseLogger,
): void {
  const from = message.from;
  const msgId = message.id;

  log.info({ type: message.type, from, msgId }, "Incoming message");

  switch (message.type) {
    case "text":
      // TODO: Add your text message handling logic here
      log.info({ body: message.text?.body }, "Text message received");
      break;

    case "image":
      // TODO: Download media via Graph API using message.image.id
      log.info({ mediaId: message.image?.id }, "Image received");
      break;

    case "audio":
      // TODO: Download media via Graph API using message.audio.id
      log.info({ mediaId: message.audio?.id }, "Audio received");
      break;

    case "video":
      // TODO: Download media via Graph API using message.video.id
      log.info({ mediaId: message.video?.id }, "Video received");
      break;

    case "document":
      // TODO: Download media via Graph API using message.document.id
      log.info(
        { mediaId: message.document?.id, filename: message.document?.filename },
        "Document received",
      );
      break;

    case "location":
      // TODO: Process location data
      log.info(
        { lat: message.location?.latitude, lng: message.location?.longitude },
        "Location received",
      );
      break;

    case "contacts":
      // TODO: Process shared contacts
      log.info(
        { count: message.contacts?.length },
        "Contact(s) received",
      );
      break;

    case "interactive":
      // TODO: Handle button/list replies
      log.info(
        {
          interactiveType: message.interactive?.type,
          id:
            message.interactive?.button_reply?.id ??
            message.interactive?.list_reply?.id,
        },
        "Interactive reply received",
      );
      break;

    default:
      log.warn({ type: message.type }, "Unhandled message type");
  }
}

// ---------------------------------------------------------------------------
// Status handler
// ---------------------------------------------------------------------------

function handleStatus(status: Status, log: FastifyBaseLogger): void {
  log.info(
    {
      messageId: status.id,
      recipientId: status.recipient_id,
      status: status.status,
      timestamp: status.timestamp,
    },
    "Status update",
  );

  switch (status.status) {
    case "sent":
      // TODO: Update message status in your database
      break;
    case "delivered":
      // TODO: Update message status in your database
      break;
    case "read":
      // TODO: Update message status in your database
      break;
    case "failed":
      log.error({ errors: status.errors }, "Message delivery failed");
      // TODO: Handle failed delivery (retry, notify, etc.)
      break;
  }
}
