# CattyMod AI

**The AI server powering CattyMod.**

[CattyMod AI](https://ai.cattymod.app) is the backend server responsible for handling online AI-powered features in [CattyMod](https://cattymod.app). It runs on Cloudflare Workers and uses Cloudflare Workers AI and Workers KV.

## 🚀 Deployment

Deploy your own instance of CattyMod AI in just a few steps!

### 1. Deploy to Cloudflare

Click the button below to get started:

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cattymod/ai)

Follow the on-screen instructions to create your Cloudflare Worker.

### 2. Create a Workers KV namespace

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Navigate to **Storage & databases → Workers KV**.
3. Click **Create Application**.
4. Give your namespace a name (for example, `cm-ai`).
5. Make sure **Standard** is selected, then click **Create**.

### 3. Configure your bindings

Open your newly created Worker and navigate to its settings.

Add the following bindings:

| Binding type | Variable Name | Configuration |
|---|---|---|
| Workers AI | AI |Connect your Workers AI binding. |
| Workers KV | CHATS |Select the KV namespace you created in the previous step. |

Make sure both bindings are configured correctly before continuing.

### 4. Deploy your Worker

1. Open **Edit Code** in your Worker.
2. Make a small change to the code (for example, add a newline).
3. Click **Deploy** to publish your Worker.

That's it! Your CattyMod AI server should now be deployed. 🎉

## 📡 API Reference

CattyMod AI provides a simple HTTP API for generating AI responses and maintaining conversations.

### Endpoint
```http
GET https://ai.cattymod.app/
```
**OR**
```http
GET https://your-worker.your-subdomain.workers.dev/
```

### Query Parameters

| Parameter | Required | Description |
|---|---|---|
| `prompt` | Yes | The message to send to the AI. |
| `id` | No | An existing chat ID to continue a conversation. |
| `copilot` | No | Enables CattyMod Copilot mode when present. |

**Notes:**
- Prompts must not be empty.
- Prompts have a maximum length of 4,000 characters.
- A new chat ID is automatically generated if one isn't provided.
- Chat sessions expire after 1 hour of inactivity.
- Copilot mode adds CattyMod-specific instructions to the AI.

### Example Requests

**Start a conversation:**

```http
GET /?prompt=Hello!
```

**Continue a conversation:**

```http
GET /?prompt=Tell%20me%20more&id=YOUR_CHAT_ID
```

**Use CattyMod Copilot:**

```http
GET /?prompt=Help%20me%20with%20Scratch&copilot
```

**Continue a Copilot conversation:**

```http
GET /?prompt=Give%20me%20an%20example&id=YOUR_CHAT_ID
```

### Response Format

Successful requests return JSON in the following format:

```json
{
  "success": true,
  "question": "Hello!",
  "response": "Hey! How can I help you today?",
  "id": "generated-chat-id"
}
```

| Property | Type | Description |
|---|---|---|
| `success` | Boolean | Whether the request succeeded. |
| `question` | String | The original prompt. |
| `response` | String | The AI-generated response. |
| `id` | String | The chat ID used to maintain conversation history. |
| `error` | String | Error description, only included when applicable. |

### Error Codes

| HTTP Status | Description |
|---|---|
| `400` | Missing or empty prompt, or prompt exceeds 4,000 characters. |
| `404` | Chat ID doesn't exist or has expired. |
| `405` | Unsupported HTTP method. |
| `429` | Rate limit exceeded. |
| `500` | Internal server error or unexpected AI response. |

### Rate Limits

To prevent abuse, the API uses per-IP rate limiting.

- **10 requests** per IP address.
- **60-second** rate limit window.
- Requests exceeding the limit receive HTTP `429`.

### Conversation History

Conversations are stored using Cloudflare Workers KV.

- Each conversation has a unique ID.
- Conversation history is retained for 1 hour.
- The latest 20 messages are kept in the conversation history.
- Expired conversations can no longer be continued.

### AI Model

The API currently uses Google's Gemma 4 26B A4B Instruct model through Cloudflare Workers AI.

```text
@cf/google/gemma-4-26b-a4b-it
```

Responses are limited to 700 generated tokens.

### CORS

The API supports cross-origin requests.

- Allowed origins: `*`
- Allowed methods: `GET`, `OPTIONS`
- Allowed headers: `Content-Type`

This allows the API to be accessed from browser-based applications.

## 🛠️ Built With

- [Cloudflare Workers](https://developers.cloudflare.com/workers/) - Serverless runtime.
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) - AI inference.
- [Cloudflare Workers KV](https://developers.cloudflare.com/kv/) - Key-value storage.

## 📄 License

See the [repository](https://github.com/cattymod/ai) for license information.
