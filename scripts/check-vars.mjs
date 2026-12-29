// Lecture 2.1/2.2: check that every template variable has a value in every test case, BEFORE any model call.
// Reads only local YAML (including file:// prompts and file:// test datasets). It never calls a provider and never prints environment values.
// Limit: handles plain {{name}} references (optionally with filters such as {{ name | trim }}),
// not full Nunjucks logic such as loops or conditionals.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "js-yaml";

const REF = /\{\{\s*([A-Za-z_][A-Za-z0-9_]*)/g;

export function promptEntries(config) {
  return (config.prompts ?? []).map((p, i) => {
    if (typeof p === "string") return { id: p, label: p, text: p, index: i };
    const text = p.raw ?? p.id ?? "";
    return { id: p.id ?? text, label: p.label ?? p.id ?? text, text, index: i };
  });
}

export function referencedVars(text) {
  return [...new Set([...String(text).matchAll(REF)].map((m) => m[1]))];
}

// Returns { problems: [{test, prompt, kind, variable}], checked } without touching the network.
export function checkConfig(config) {
  const prompts = promptEntries(config);
  const defaults = config.defaultTest?.vars ?? {};
  const problems = [];
  let checked = 0;
  (config.tests ?? []).forEach((t, ti) => {
    const name = t.description ?? `test #${ti + 1}`;
    const vars = { ...defaults, ...(t.vars ?? {}) };
    const selected = t.prompts ? prompts.filter((p) => t.prompts.includes(p.label) || t.prompts.includes(p.id)) : prompts;
    if (selected.length === 0) problems.push({ test: name, prompt: "(none)", kind: "no-matching-prompt", variable: "" });
    const used = new Set();
    for (const p of selected) {
      if (/^file:\/\//.test(p.text)) continue;
      for (const v of referencedVars(p.text)) {
        used.add(v);
        checked++;
        const value = vars[v];
        if (value === undefined || value === null || String(value).trim() === "") {
          problems.push({ test: name, prompt: p.label, kind: "missing", variable: v });
        }
      }
    }
    for (const v of Object.keys(t.vars ?? {})) {
      if (selected.length && !used.has(v)) problems.push({ test: name, prompt: "-", kind: "unused", variable: v });
    }
  });
  return { problems, checked };
}

export function resolveFileRefs(config, baseDir) {
  const read = (ref) => readFileSync(resolve(baseDir, ref.replace(/^file:\/\//, "")), "utf8");
  const out = { ...config };
  out.prompts = (config.prompts ?? []).map((p) => {
    const id = typeof p === "string" ? p : p.id;
    if (typeof id === "string" && /^file:\/\/.+\.(txt|md|prompt)$/.test(id)) {
      return { id, label: typeof p === "string" ? id : p.label ?? id, raw: read(id) };
    }
    return p;
  });
  const tests = config.tests;
  const list = Array.isArray(tests) ? tests : tests ? [tests] : [];
  out.tests = list.flatMap((t) => (typeof t === "string" && /^file:\/\/.+\.ya?ml$/.test(t) ? load(read(t)) : [t]));
  return out;
}

export function main(argv) {
  const i = argv.indexOf("--config");
  const file = i >= 0 ? argv[i + 1] : "promptfooconfig.yaml";
  const config = resolveFileRefs(load(readFileSync(resolve(file), "utf8")), dirname(resolve(file)));
  const { problems, checked } = checkConfig(config);
  const missing = problems.filter((p) => p.kind !== "unused");
  for (const p of problems) {
    const tag = p.kind === "unused" ? "WARN" : "FAIL";
    console.log(`${tag} ${p.kind}: variable "${p.variable}" test "${p.test}" prompt "${String(p.prompt).slice(0, 40)}"`);
  }
  console.log(missing.length ? `Variable check FAILED (${missing.length}) in ${file}` : `Variable check OK: ${checked} references resolved in ${file}`);
  return missing.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
