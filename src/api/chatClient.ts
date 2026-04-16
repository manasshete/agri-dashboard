import { sendGroqChat, type FarmChatContext } from "@/api/groqClient";
import { getMockBotReply } from "@/mocks/chatReplies";

const API_URL = import.meta.env.VITE_CHAT_API_URL as string | undefined;
const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY as string | undefined;

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type SendChatParams = {
  /** Conversation including the latest user message. */
  messages: ChatTurn[];
  farm?: FarmChatContext;
};

function lastUserText(messages: ChatTurn[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "user") return messages[i].content;
  }
  return "";
}

/**
 * Sends the conversation to a chat backend.
 * Priority: **Groq** (`VITE_GROQ_API_KEY`) → custom `VITE_CHAT_API_URL` → offline mock.
 *
 * Note: a `VITE_*` API key is visible in the browser bundle — fine for demos; use a server proxy in production.
 */
export async function sendChatMessage(params: SendChatParams): Promise<string> {
  const { messages, farm } = params;
  const tail = lastUserText(messages);

  if (GROQ_KEY?.trim()) {
    return sendGroqChat(messages, farm, GROQ_KEY.trim());
  }

  if (API_URL) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: tail, messages, farm }),
    });
    if (!res.ok) throw new Error(`Chat API error: ${res.status}`);
    const data = (await res.json()) as { reply?: string };
    if (!data.reply) throw new Error("Invalid chat response");
    return data.reply;
  }

  await new Promise((r) => setTimeout(r, 400));
  return getMockBotReply(tail, farm);
}
