import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { EXCUSE } from "./src/excuse.ts";

export function validateExcuse(text: string): string[] {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 140) problems.push("length " + text.length + " not in 1..140");
  if (/[\r\n]/.test(text)) problems.push("embedded newline");
  if (text.trim() === "") problems.push("whitespace only");
  if (/mock|coverage/i.test(text)) problems.push("banned cliche");
  if ((text.match(/[.!?](\s|$)/g) ?? []).length > 1) problems.push("more than one sentence");
  return problems;
}

export function auditStats(text: string): { chars: number; bytes: number; words: number } {
  return {
    chars: text.length,
    bytes: Buffer.byteLength(text, "utf8"),
    words: text.split(/\s+/).filter(Boolean).length,
  };
}

export function emitEntry(text: string, path: string): void {
  const problems = validateExcuse(text);
  if (problems.length > 0) throw new Error(problems.join("; "));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text + "\n", "utf8");
}

function run(): void {
  const args = process.argv.slice(2);
  const inspectOnly = args.includes("--stats") || args.includes("--print");
  if (args.includes("--stats")) console.log(JSON.stringify(auditStats(EXCUSE)));
  if (args.includes("--print")) console.log(EXCUSE);
  if (inspectOnly && !args.includes("--check-only")) return;
  if (args.includes("--check-only")) {
    const problems = validateExcuse(EXCUSE);
    if (problems.length > 0) {
      console.error(problems.join("; "));
      process.exitCode = 1;
    } else {
      console.log("check ok");
    }
    return;
  }
  emitEntry(EXCUSE, process.env.ENTRY_OUTPUT_PATH ?? "/output/entry.txt");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) run();
