import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { isRealEnvValue } from '../utils/env.ts';
import { logEvent } from '../utils/logger.ts';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

const MAX_MESSAGES = 16;
const MAX_MESSAGE_CHARS = 2000;

const SYSTEM_INSTRUCTION =
  'You are AstroBot, the spiritual and shopping guide for Astro Logical™ Solutions. Give helpful, concise, accurate guidance on pure Nepal-sourced Rudraksha beads, natural gemstones (Pukhraj, Neelam, Manik, etc.), traditional pooja essentials, Vastu, Numerology, Vedic astrology consultations, and order/shipping support. Never invent order statuses, fake lab numbers, or fake certifications; for live order tracking or billing help, direct the user to the Orders page, Contact page, or WhatsApp Desk.';

let cachedClient: { apiKey: string; client: GoogleGenAI } | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  if (!isRealEnvValue(apiKey)) return null;
  if (!cachedClient || cachedClient.apiKey !== apiKey) {
    cachedClient = {
      apiKey,
      client: new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      }),
    };
  }
  return cachedClient.client;
}

export async function handleGeminiChat(req: Request, res: Response) {
  try {
    const rawMessages = req.body?.messages;
    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      res.status(400).json({ success: false, error: 'A non-empty messages array is required.' });
      return;
    }

    // Sanitize, validate roles/lengths, and cap conversation window
    const sanitized: ChatMessageInput[] = [];
    for (const item of rawMessages) {
      if (!item || typeof item !== 'object') continue;
      const role = item.role === 'user' || item.role === 'assistant' ? item.role : null;
      const content = typeof item.content === 'string' ? item.content.trim() : '';
      if (!role || !content) continue;
      sanitized.push({
        role,
        content: content.slice(0, MAX_MESSAGE_CHARS),
      });
    }

    // Strip any leading assistant greeting so the turn history always begins with user_input
    while (sanitized.length > 0 && sanitized[0].role !== 'user') {
      sanitized.shift();
    }

    const bounded = sanitized.slice(-MAX_MESSAGES);
    if (bounded.length === 0 || bounded[bounded.length - 1].role !== 'user') {
      res.status(400).json({ success: false, error: 'Latest message must be a non-empty user message.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        success: false,
        error: 'Assistant is temporarily unavailable. Please use WhatsApp Help or raise a support ticket.',
      });
      return;
    }

    const inputHistory = bounded.map((m) => ({
      type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text: m.content }],
    }));

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputHistory,
      system_instruction: SYSTEM_INSTRUCTION,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        success: false,
        error: 'Received an empty response. Please try asking again.',
      });
      return;
    }

    res.json({ success: true, reply });
  } catch (err) {
    const error = err as { status?: number; code?: number; message?: string };
    const statusCode = Number(error?.status || error?.code || 500);
    logEvent('error', 'gemini_chat_failed', {
      status: statusCode,
      message: error?.message || 'Unknown error',
    });

    if (statusCode === 429) {
      res.status(429).json({
        success: false,
        error: 'Too many requests right now. Please wait a moment and try again.',
      });
      return;
    }
    if (statusCode === 400 || statusCode === 403) {
      res.status(502).json({
        success: false,
        error: 'Unable to reach the assistant service right now. Please check server configuration or try WhatsApp Help.',
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Something went wrong while generating a reply. Please try again.',
    });
  }
}
