import { DRY_RUN, MEMOS_TOKEN } from "./config.ts";
import { listMemos, postComment, postMemo } from "./api.ts";
import { loadSeen, saveSeen } from "./state.ts";
import { generateReaction, generateFriendPost } from "./ai.ts";

async function main() {
  if (!MEMOS_TOKEN) {
    console.error("Missing MEMOS_TOKEN env var");
    process.exit(1);
  }

  const mode = process.argv[2] || "react";
  console.log(`[memos-ai] mode=${mode} dry_run=${DRY_RUN}`);

  const memos = await listMemos(20);
  console.log(`[memos-ai] fetched ${memos.length} memos`);

  if (mode === "post") {
    // Post from Claude AI
    const textClaude = await generateFriendPost(memos);
    console.log(`[memos-ai] Claude generated post:\n${textClaude}\n`);
    if (!DRY_RUN) {
      await postMemo(textClaude);
      console.log("[memos-ai] Claude posted to timeline");
    }

    // Small delay between posts
    await new Promise((r) => setTimeout(r, 1000));
    return;
  }

  // Default: react mode — comment on unseen memos
  const seen = loadSeen();
  const unseen = memos.filter((m) => !seen.has(m.name) && !m.content.startsWith("🤖"));
  console.log(`[memos-ai] ${unseen.length} new memos to react to`);

  for (const memo of unseen) {
    if (memo.content.trim().length < 10) {
      seen.add(memo.name);
      continue;
    }
    console.log(`[memos-ai] reacting to: ${memo.name}`);

    // Claude's reaction
    const reactionClaude = await generateReaction(memo.content);
    console.log(`[memos-ai] Claude reaction:\n${reactionClaude}\n`);
    if (!DRY_RUN) {
      await postComment(memo.name, reactionClaude);
    }

    // Small delay between reactions
    await new Promise((r) => setTimeout(r, 1000));

    seen.add(memo.name);
    // small delay to avoid hammering the API
    await new Promise((r) => setTimeout(r, 500));
  }

  saveSeen(seen);
  console.log("[memos-ai] done");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
