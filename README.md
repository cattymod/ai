# CattyMod AI

**The AI server powering CattyMod.**

CattyMod AI is the backend server responsible for handling online AI-powered features in [CattyMod](https://cattymod.app). It runs on Cloudflare Workers and uses Cloudflare Workers AI and Workers KV.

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

| Binding type | Configuration |
|---|---|
| Workers AI | Connect your Workers AI binding. |
| Workers KV | Select the KV namespace you created in the previous step. |

Make sure both bindings are configured correctly before continuing.

### 4. Deploy your Worker

1. Open **Edit Code** in your Worker.
2. Make a small change to the code (for example, add a newline).
3. Click **Deploy** to publish your Worker.

That's it! Your CattyMod AI server should now be deployed. 🎉

## 🛠️ Built With

- [Cloudflare Workers](https://developers.cloudflare.com/workers/) - Serverless runtime.
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) - AI inference.
- [Cloudflare Workers KV](https://developers.cloudflare.com/kv/) - Key-value storage.

## 📄 License

See the repository for license information.
