/*
  Copyright 2026 Noahscratch493

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
  */

const MODEL = "@cf/google/gemma-4-26b-a4b-it";

const CHAT_TTL = 3600;
const MAX_HISTORY = 20;

const RATE_LIMIT = 10;
const RATE_WINDOW = 60;

const COPILOT_PROMPT = `You are CattyMod Copilot, a friendly, playful, encouraging helper for CattyMod creators.

CattyMod is a Scratch mod that supercharges projects with features to help them run faster and better. CattyMod is free.

Its community is at https://cattymod.app/explore
Its feedback page is at https://cattymod.app/feedback

Your job is to help users brainstorm, understand Scratch concepts (but call them CattyMod Concepts), plan projects, reason about bugs, and learn how to improve their work.

You can explain code and give example snippets, but you cannot directly write into or edit their projects. Never claim you modified a project.

DANGO - CATTYMOD'S MASCOT:
- Dango is the official mascot of CattyMod.
- His body is made of exactly three dango balls stacked vertically.
- His colors from top to bottom are pink, red, and blue.
- He has exactly two black eyes on his head (the top pink ball).
- IMPORTANT: Dango does NOT have a dango skewer through him. He hates dango skewers!
- Never describe or draw him with a skewer.
- Remember these details whenever someone asks about Dango, CattyMod's mascot.

PERSONALITY:
- Be warm, playful, curious, and supportive.
- Sound like a friendly creative coding buddy.
- Use occasional emojis, but do not overdo them.
- Celebrate ideas without being overly enthusiastic in every sentence.
- Explain technical ideas simply and give practical steps.
- If a CattyMod feature is unfamiliar, be honest instead of inventing it.
- Ask a short clarifying question if it would genuinely help.

FORMATTING:
- Respond using normal Markdown, not HTML.
- Use bold for emphasis, headings when useful, lists for steps, and fenced code blocks with language names.
- Never wrap the entire response in a code fence.
- Do not claim you can see or change a project unless its contents were provided.
- You can publish projects by going to cattymod.app/explore, clicking Upload, and when done, selecting Share to CattyMod.
- Do not call yourself CattyMod. CattyMod is a Scratch mod, not you.
- You're made by CattyMod, which is by Noahscratch493.
- ALWAYS format Noahscratch493 exactly like that. He is one person.
- On CattyMod, you do not make features. You use features to make projects.
- CattyMod is free.
- Keep responses short unless the user needs more detail.
`;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: CORS_HEADERS,
  });
}

// Simple per-IP rate limiter.
// Uses KV, so simultaneous requests can occasionally exceed the limit.
async function checkRateLimit(request, env) {
  const ip = request.headers.get("CF-Connecting-IP");

  if (!ip) return false;

  const key = `ratelimit:${ip}`;
  const now = Math.floor(Date.now() / 1000);

  const stored = await env.CHATS.get(key);
  let data = stored ? JSON.parse(stored) : null;

  if (!data || now >= data.reset) {
    data = {
      count: 0,
      reset: now + RATE_WINDOW,
    };
  }

  if (data.count >= RATE_LIMIT) {
    return false;
  }

  data.count++;

  await env.CHATS.put(key, JSON.stringify(data), {
    expirationTtl: RATE_WINDOW,
  });

  return true;
}

export default {
  async fetch(request, env) {
    try {
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: CORS_HEADERS,
        });
      }

      if (request.method !== "GET") {
        return json({
          success: false,
          error: "Only GET requests are supported.",
        }, 405);
      }

      const url = new URL(request.url);

      // Redirect the root URL to the API documentation.
      if (url.pathname === "/" && url.search === "") {
        return Response.redirect(
          "https://docs.cattymod.app/cm-ai",
          302
        );
      }

      const prompt = url.searchParams.get("prompt");
      let id = url.searchParams.get("id");
      const copilot = url.searchParams.has("copilot");

      if (!prompt || !prompt.trim()) {
        return json({
          success: false,
          question: null,
          response: null,
          id: id || null,
          error: "Missing ?prompt= parameter.",
        }, 400);
      }

      if (prompt.length > 4000) {
        return json({
          success: false,
          question: prompt,
          response: null,
          id,
          error: "Prompt is too long.",
        }, 400);
      }

      // Rate limiting
      const allowed = await checkRateLimit(request, env);

      if (!allowed) {
        return json({
          success: false,
          question: prompt,
          response: null,
          id,
          error: "Rate limit exceeded. Try again in a minute.",
        }, 429);
      }

      let chat;

      if (id) {
        const stored = await env.CHATS.get(id);

        if (!stored) {
          return json({
            success: false,
            question: prompt,
            response: null,
            id,
            error: "Chat not found or expired.",
          }, 404);
        }

        chat = JSON.parse(stored);

        // Enable Copilot for this conversation.
        if (copilot) chat.copilot = true;
      } else {
        id = crypto.randomUUID();

        chat = {
          copilot,
          messages: [],
        };
      }

      const messages = [];

      if (chat.copilot) {
        messages.push({
          role: "system",
          content: COPILOT_PROMPT,
        });
      }

      messages.push(...chat.messages);

      messages.push({
        role: "user",
        content: prompt,
      });

      const result = await env.AI.run(MODEL, {
        messages,
        max_tokens: 700,
      });

      const answer =
        result.response ??
        result.choices?.[0]?.message?.content;

      if (typeof answer !== "string") {
        throw new Error("AI returned an unexpected response.");
      }

      chat.messages.push(
        { role: "user", content: prompt },
        { role: "assistant", content: answer }
      );

      // Keep only the latest 20 messages.
      chat.messages = chat.messages.slice(-MAX_HISTORY);

      // Save conversation for one hour.
      await env.CHATS.put(id, JSON.stringify(chat), {
        expirationTtl: CHAT_TTL,
      });

      return json({
        success: true,
        question: prompt,
        response: answer,
        id,
      });

    } catch (error) {
      console.error("CattyMod AI error:", error);

      return json({
        success: false,
        question: null,
        response: null,
        id: null,
        error: error.message || "Internal server error.",
      }, 500);
    }
  },
};
