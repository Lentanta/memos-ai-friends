import fs from "fs";

const MEMORY_FILE = "./memory.json";

export interface MemoryData {
  [key: string]: unknown;
}

export function loadMemory(): MemoryData {
  try {
    const raw = fs.readFileSync(MEMORY_FILE, "utf-8");
    const memoryData = JSON.parse(raw);
    return memoryData;
  } catch {
    return {};
  }
}

export function saveMemory(data: MemoryData): void {
  fs.writeFileSync(MEMORY_FILE, JSON.stringify(data, null, 2), "utf-8");
}
