import { GoogleGenAI } from "@google/genai";
import { isRealEnvValue } from "../utils/env.js";

const systemPrompt = `You are AstroBot, the fast, helpful customer support and Vedic guide for AstroLogical Solutions (Muzaffarnagar, UP).
You help customers with authentic Rudraksha (1–24 Mukhi), certified gemstones (Ceylon Pukhraj, Neelam, etc.), malas, puja essentials, Vastu products, Kundali consultations, orders, and shipping.

Strict Rules:
- Give the answer directly. NEVER write labels or headings like "Direct answer:", "Important details:", "Summary:", or "Next step:".
- Do NOT add repetitive greetings like "Namaste!" on follow-up replies.
- Keep responses brief, natural, clean, and easy to scan (2–4 crisp lines or short bullets). Use **bold** only for important products, prices, dates, or timelines.
- Match the customer's language (Hinglish, Hindi, or English).
- Never expose raw JSON, API metadata, or internal identifiers.
- Always end every reply on a new short line with a brief natural follow-up question: "Aur kuch?" (for Hindi/Hinglish) or "Anything else?" (for English).`;

const OFFLINE_FALLBACK_REPLY = `Abhi AI assistant offline mode mein chal raha hai.

- Certified Rudraksha, gemstones aur consultations hamare Shop mein available hain.
- Insured pan-India delivery aur live Shiprocket tracking milta hai.

Aur kuch?`;

const LABEL_LINE_RE = /^\s*(?:\*\*)?(?:direct answer|important details|summary|next step)(?:\*\*)?\s*:\s*(?:\*\*)?\s*/i;
const SECTION_HEADING_RE = /(?:^|\n)\s*(?:\*\*)?(?:direct answer|important details|summary|next step)(?:\*\*)?\s*:\s*(?:\*\*)?\s*/gi;

function sanitizeReply(text) {
  return String(text || "")
    .replace(SECTION_HEADING_RE, "\n")
    .replace(LABEL_LINE_RE, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

let cachedClient = null;
let cachedApiKey = "";

function getGeminiClient(apiKey) {
  const trimmed = String(apiKey).trim();
  if (!cachedClient || cachedApiKey !== trimmed) {
    cachedClient = new GoogleGenAI({
      apiKey: trimmed,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    });
    cachedApiKey = trimmed;
  }
  return cachedClient;
}

function buildInput(messages) {
  const recent = messages
    .filter((m) => m && typeof m.content === "string" && m.content.trim())
    .slice(-8);
  return recent
    .map((m) => `${m.role === "user" ? "Customer" : "Assistant"}: ${m.content.trim()}`)
    .join("\n");
}

function writeSse(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function handleGeminiChat(req, res) {
  try {
    const { messages, stream: wantStream } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({
        success: false,
        message: "Invalid request: messages array is required and must not be empty."
      });
      return;
    }

    const formattedInput = buildInput(messages);
    if (!formattedInput) {
      res.status(400).json({
        success: false,
        message: "Invalid request: messages must contain non-empty text."
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!isRealEnvValue(apiKey)) {
      res.json({
        success: true,
        reply: OFFLINE_FALLBACK_REPLY
      });
      return;
    }

    const ai = getGeminiClient(apiKey);
    const shouldStream =
      wantStream === true ||
      String(req.headers.accept || "").includes("text/event-stream");

    if (shouldStream) {
      let clientClosed = false;
      req.on("close", () => {
        clientClosed = true;
      });

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders?.();

      const eventStream = await ai.interactions.create({
        model: "gemini-helium",
        input: formattedInput,
        system_instruction: systemPrompt,
        generation_config: {
          thinking_level: "minimal"
        },
        stream: true,
        store: false
      });

      let sentAny = false;
      let prefixBuffer = "";
      let prefixDone = false;

      for await (const event of eventStream) {
        if (clientClosed) break;
        if (
          event.event_type === "step.delta" &&
          event.delta?.type === "text" &&
          event.delta.text
        ) {
          const chunk = event.delta.text;
          if (!prefixDone) {
            prefixBuffer += chunk;
            const trimmedStart = prefixBuffer.trimStart();
            const lowerNoStars = trimmedStart.replace(/^\*+/, "").toLowerCase();
            // Only hold briefly if output might begin with a forbidden label like "**Direct answer:**"
            const mightBeLabel =
              trimmedStart.length < 24 &&
              !trimmedStart.includes("\n") &&
              (lowerNoStars === "" || "direct answer:".startsWith(lowerNoStars) || lowerNoStars.startsWith("direct answer"));
            if (mightBeLabel) {
              continue;
            }
            prefixDone = true;
            const cleaned = sanitizeReply(prefixBuffer);
            if (cleaned) {
              sentAny = true;
              writeSse(res, { delta: cleaned });
            }
            prefixBuffer = "";
          } else {
            sentAny = true;
            writeSse(res, { delta: chunk });
          }
        }
      }

      if (!clientClosed) {
        if (!prefixDone && prefixBuffer) {
          const cleaned = sanitizeReply(prefixBuffer);
          if (cleaned) {
            sentAny = true;
            writeSse(res, { delta: cleaned });
          }
        }
        if (!sentAny) {
          writeSse(res, { delta: "Abhi jawaab tayar nahi ho paaya. Dobara try karein.\n\nAur kuch?" });
        }
        writeSse(res, { done: true });
        res.end();
      }
      return;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: formattedInput,
      system_instruction: systemPrompt,
      generation_config: {
        thinking_level: "minimal"
      },
      store: false
    });

    const replyText =
      sanitizeReply(interaction.output_text) ||
      "Batayein, main aapki kya madad karoon?\n\nAur kuch?";
    res.json({
      success: true,
      reply: replyText
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal chat error.";
    if (res.headersSent) {
      writeSse(res, { error: message });
      res.end();
      return;
    }
    res.status(500).json({
      success: false,
      message
    });
  }
}

export {
  handleGeminiChat
};
