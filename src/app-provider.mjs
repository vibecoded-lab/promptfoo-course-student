import { runRag } from "./app.mjs";

// Promptfoo provider for the RAG application. By default it calls the live local model.
// config.candidate_var names a test variable holding a FIXED candidate payload: a clearly labelled contract-test mode
// where retrieval is real and generation is replaced by supplied text. It is not a live model result.
export default class AppProvider {
  constructor(options = {}) {
    this.config = options.config ?? {};
    this.providerId = options.id ?? (this.config.candidate_var ? "rag-app-fixed-candidate" : "rag-app-live");
  }

  id() {
    return this.providerId;
  }

  async callApi(prompt, context) {
    const candidateVar = this.config.candidate_var;
    const generate = candidateVar ? async () => ({ text: String(context?.vars?.[candidateVar] ?? "") }) : undefined;
    const result = await runRag(prompt, { k: this.config.k ?? 2, generate, model: this.config.model });
    const retrieval = result.trace.find((t) => t.stage === "retrieval");
    return {
      output: JSON.stringify(result),
      metadata: { retrieved_context: retrieval?.detail.documents ?? [], mode: candidateVar ? "fixed-candidate" : "live" },
    };
  }
}
