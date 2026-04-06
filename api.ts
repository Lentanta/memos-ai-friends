import { Memo, ListMemosResponse } from "./types.ts";
import { MEMOS_HOST, MEMOS_TOKEN } from "./config.ts";

export async function listMemos(pageSize = 10): Promise<Memo[]> {
  const res = await fetch(
    `${MEMOS_HOST}/api/v1/memos?pageSize=${pageSize}&state=NORMAL`,
    { headers: { Authorization: `Bearer ${MEMOS_TOKEN}` } }
  );

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`List memos failed: ${res.status} - ${errorText}`);
  }

  const data = (await res.json()) as ListMemosResponse;
  return data.memos || [];
}

export async function postComment(memoName: string, content: string): Promise<void> {
  const memoId = memoName.split("/").pop();
  const res = await fetch(`${MEMOS_HOST}/api/v1/memos/${memoId}/comments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${MEMOS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content, state: "NORMAL", visibility: "PUBLIC" }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Post comment failed: ${res.status} - ${errorText}`);
  }
}

export async function postMemo(content: string): Promise<void> {
  const res = await fetch(`${MEMOS_HOST}/api/v1/memos`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${MEMOS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content, state: "NORMAL", visibility: "PUBLIC" }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Post memo failed: ${res.status} - ${errorText}`);
  }
}
