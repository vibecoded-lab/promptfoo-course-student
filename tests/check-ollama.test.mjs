import test from "node:test";
import assert from "node:assert/strict";
import { buildOllamaRecord } from "../scripts/check-ollama.mjs";

const tags = { models: [{ name: "nemotron-3-nano:4b", digest: "d94b6dfae26d340fd16599d8cd5301945bb42b6bd7a7c70f2078559562f60cbe", size: 2837597147 }] };

test("records the version and identity of an installed model", () => {
  const r = buildOllamaRecord({ version: "0.40.26" }, tags, "nemotron-3-nano:4b");
  assert.deepEqual(r, { ollama: "0.40.26", model: "nemotron-3-nano:4b", model_digest: "d94b6dfae26d", model_size_bytes: 2837597147 });
});

test("a missing model is an error that lists what is installed", () => {
  assert.throws(() => buildOllamaRecord({ version: "0.40.26" }, tags, "no-such-model:1b"), /not installed \(installed: nemotron-3-nano:4b\)/);
});

test("an empty inventory is reported as none", () => {
  assert.throws(() => buildOllamaRecord({ version: "0.40.26" }, { models: [] }, "x"), /installed: none/);
});
