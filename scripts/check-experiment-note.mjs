#!/usr/bin/env node
// Lecture 2.4: review an experiment note against its run metadata BEFORE it is believed.
// Usage: node scripts/check-experiment-note.mjs <metadata.json> <note.md>
// Exit 0 = no unsupported claim found by these rules; exit 1 = at least one. The rules are small and literal:
// they catch the two mistakes taught in this lecture, not every possible misleading sentence.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function reviewNote(meta, note) {
  const problems = [];
  const text = String(note);
  if (meta.cache_enabled && /(independent|repeated|repeat|consistent|variab|reliab)/i.test(text)) {
    problems.push("Cache was enabled: cached rows are replays, so they are not independent repeated generations.");
  }
  if (meta.cached_results > 0 && /(fresh|independent)/i.test(text) && !/not (independent|fresh)/i.test(text)) {
    problems.push(`${meta.cached_results} result(s) were served from cache but the note calls the data fresh or independent.`);
  }
  const router = (meta.providers ?? []).filter((p) => /openrouter\/(free|auto)/.test(p.id ?? ""));
  if (router.length && /(same model|identical model|fixed model)/i.test(text)) {
    problems.push("A router id can change its backend between calls; it does not identify one fixed model.");
  }
  const claims = text.replace(/\b(does not|do not|doesn't|cannot|can't|not)\s+(prove|guarantee)\w*/gi, "");
  if (/(always|never|guarantee|proves?|perfectly)/i.test(claims) && meta.repeat < 30) {
    problems.push(`Absolute wording is unsupported by ${meta.repeat} repeat(s) on ${meta.dataset_cases} case(s).`);
  }
  if (!meta.budget_matches_report) problems.push("The planned call budget does not match the number of results in the report.");
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [metaFile, noteFile] = process.argv.slice(2);
  if (!metaFile || !noteFile) {
    console.error("usage: node scripts/check-experiment-note.mjs <metadata.json> <note.md>");
    process.exit(2);
  }
  const problems = reviewNote(JSON.parse(readFileSync(metaFile, "utf8")), readFileSync(noteFile, "utf8"));
  for (const p of problems) console.log(`REJECT: ${p}`);
  console.log(problems.length ? `Note review FAILED (${problems.length}) for ${noteFile}` : `Note review OK for ${noteFile}`);
  process.exit(problems.length ? 1 : 0);
}
