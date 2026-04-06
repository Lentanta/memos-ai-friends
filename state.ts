import fs from "fs";
import { STATE_FILE } from "./config.ts";

export function loadSeen(): Set<string> {
  try {
    const raw = fs.readFileSync(STATE_FILE, "utf-8");
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

export function saveSeen(seen: Set<string>): void {
  fs.writeFileSync(STATE_FILE, JSON.stringify([...seen]), "utf-8");
}
