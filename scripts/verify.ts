import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { emitEntry, validateExcuse } from "../main.ts";
import { EXCUSE } from "../src/excuse.ts";

const dir = mkdtempSync(join(tmpdir(), "excuse-"));
const out = join(dir, "entry.txt");
try {
  emitEntry(EXCUSE, out);
  const line = readFileSync(out, "utf8").replace(/\r?\n$/, "");
  const problems = validateExcuse(line);
  if (problems.length > 0) throw new Error(problems.join("; "));
  console.log("OK (" + line.length + " chars): " + line);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
