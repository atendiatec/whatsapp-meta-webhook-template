// ---------------------------------------------------------------------------
// Meta WhatsApp Cloud API — Webhook Payload Types
// Reference: https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks
// ---------------------------------------------------------------------------

export interface WebhookPayload {
  object: string;
  entry: Entry[];
}

export interface Entry {
  id: string;
  changes: Change[];
}

export interface Change {
  value: Value;
  field: string;
}

export interface Value {
  messaging_product: "whatsapp";
  metadata: Metadata;
  contacts?: Contact[];
  messages?: Message[];
  statuses?: Status[];
  errors?: WebhookError[];
}

export interface Metadata {
  display_phone_number: string;
  phone_number_id: string;
}

// ---------------------------------------------------------------------------
// Contact (sender info, not the "contacts" message type)
// ---------------------------------------------------------------------------

export interface Contact {
  profile: { name: string };
  wa_id: string;
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export type MessageType =
  | "text"
  | "image"
  | "audio"
  | "video"
  | "document"
  | "location"
  | "contacts"
  | "interactive"
  | "sticker"
  | "reaction"
  | "button"
  | "order"
  | "unknown";

export interface Message {
  from: string;
  id: string;
  timestamp: string;
  type: MessageType;

  // Each message type populates its corresponding field
  text?: TextMessage;
  image?: MediaMessage;
  audio?: MediaMessage;
  video?: MediaMessage;
  document?: DocumentMessage;
  location?: LocationMessage;
  contacts?: ContactCard[];
  interactive?: InteractiveMessage;
  sticker?: MediaMessage;
  reaction?: ReactionMessage;
  button?: ButtonMessage;

  // Present when the message is a reply
  context?: MessageContext;
}

export interface TextMessage {
  body: string;
}

export interface MediaMessage {
  id: string;
  mime_type: string;
  sha256?: string;
  caption?: string;
}

export interface DocumentMessage extends MediaMessage {
  filename?: string;
}

export interface LocationMessage {
  latitude: number;
  longitude: number;
  name?: string;
  address?: string;
}

export interface ContactCard {
  name: {
    formatted_name: string;
    first_name?: string;
    last_name?: string;
  };
  phones?: Array<{
    phone: string;
    type: string;
    wa_id?: string;
  }>;
  emails?: Array<{
    email: string;
    type: string;
  }>;
}

export interface InteractiveMessage {
  type: "button_reply" | "list_reply";
  button_reply?: { id: string; title: string };
  list_reply?: { id: string; title: string; description?: string };
}

export interface ReactionMessage {
  message_id: string;
  emoji: string;
}

export interface ButtonMessage {
  text: string;
  payload: string;
}

export interface MessageContext {
  message_id: string;
  from?: string;
}

// ---------------------------------------------------------------------------
// Statuses
// ---------------------------------------------------------------------------

export interface Status {
  id: string;
  status: "sent" | "delivered" | "read" | "failed";
  timestamp: string;
  recipient_id: string;
  errors?: WebhookError[];
  conversation?: {
    id: string;
    origin: { type: string };
    expiration_timestamp?: string;
  };
  pricing?: {
    billable: boolean;
    pricing_model: string;
    category: string;
  };
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export interface WebhookError {
  code: number;
  title: string;
  message: string;
  error_data?: {
    details: string;
  };
}
