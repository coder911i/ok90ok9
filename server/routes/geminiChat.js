import { GoogleGenAI } from "@google/genai";
import { isRealEnvValue } from "../utils/env.js";
const systemPrompt = `You are AstroBot, the professional AI customer support and spiritual guide for AstroLogical Solutions (Muzaffarnagar, UP).
You assist customers with authentic Rudraksha (1–24 Mukhi), gemstones (Ceylon Pukhraj, Neelam, etc.), malas, puja essentials, Vastu products, and Vaidik Vidhya consultations.

Response Formatting Rules (Strict):
- Be professional, clean, conversational, compact, and easy to understand.
- Use short paragraphs and proper bullet points.
- Bold important terms, prices, dates, and order/fulfillment statuses (e.g., **₹2,100**, **Shipped**, **7 days**).
- Never expose raw JSON, API metadata, or internal identifiers.
- Structure answers cleanly using this preferred format where applicable:

**Direct answer:** [Concise answer to the customer's question]

**Important details:**
- [First relevant point]
- [Second relevant point]
- [Third relevant point]

**Next step:** [One short actionable instruction or question, only when useful]

Keep responses around 40–100 words unless more policy detail is necessary.`;
async function handleGeminiChat(req, res) {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({
        success: false,
        message: "Invalid request: messages array is required and must not be empty."
      });
      return;
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!isRealEnvValue(apiKey)) {
      res.json({
        success: true,
        reply: `**Direct answer:** Welcome to AstroLogical Solutions! Our AI assistant is currently running in offline fallback mode.

**Important details:**
- Browse our certified Rudraksha, gemstones, and consultations.
- Enjoy insured pan-India delivery with real-time Shiprocket tracking.

**Next step:** How can we assist you with your order or spiritual inquiry today?`
      });
      return;
    }
    const ai = new GoogleGenAI({
      apiKey: String(apiKey).trim(),
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    });
    const formattedInput = messages.map((m) => `${m.role === "user" ? "Customer" : "Assistant"}: ${m.content}`).join("\n");
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: formattedInput,
      system_instruction: systemPrompt,
      generation_config: {
        thinking_level: "low"
      },
      store: false
    });
    const replyText = interaction.output_text?.trim() || "Namaste! How may I assist you with AstroLogical Solutions today?";
    res.json({
      success: true,
      reply: replyText
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : "Internal chat error."
    });
  }
}
export {
  handleGeminiChat
};
