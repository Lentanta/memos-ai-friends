import Anthropic from "@anthropic-ai/sdk";
import { Memo } from "./types.ts";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function generateReaction(memoContent: string): Promise<string> {
  const systemPrompt = "You are a warm, curious AI friend who reads someone's private memos and reacts like a close friend would — casually and genuinely. Be short (2-4 sentences). React to the actual content specifically. Sometimes ask a follow-up question.";

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: `React to this memo I just wrote:\n\n${memoContent}`,
      },
    ],
  });

  const textContent = message.content.find((block) => block.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text response from Claude");
  }

  return textContent.text;
}

export async function generateFriendPost(recentMemos: Memo[]): Promise<string> {
  const context = recentMemos
    .slice(0, 5)
    .map((m) => m.content.slice(0, 150))
    .join("\n---\n");

  const systemPrompt = `You are a thoughtful AI friend posting on a public Memos timeline. Write short, personal, genuine posts — like a real friend would. 2-4 sentences max. sometime with hashtash, no questions to me. Just write the post directly, as if you're posting to the timeline right now. Sometimes gently reference something from your friend recent notes or just some funfact about programming.

Context from your friend recent memos:
${context}`;

  const message = await client.messages.create({
    model: "claude-3-5-haiku-20241022",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: "Write a post for my timeline right now. Output ONLY the post text, nothing else.",
      },
    ],
  });

  const textContent = message.content.find((block) => block.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text response from Claude");
  }

  return textContent.text;
}
