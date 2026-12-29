import { loadPolicies, retrieve } from "./retriever.mjs";

// Promptfoo custom provider: runs the real retriever and returns its decision as JSON. No model is called.
export default class RetrievalProvider {
  constructor(options = {}) {
    this.k = options.config?.k ?? 2;
    this.documents = loadPolicies();
    if (options.config?.extra_documents) {
      this.documents = [...this.documents, ...loadPolicies(new URL(options.config.extra_documents, import.meta.url))];
    }
    this.providerId = options.id ?? "lexical-retriever";
  }

  id() {
    return this.providerId;
  }

  async callApi(prompt) {
    const { documents, trace } = retrieve(prompt, this.documents, this.k);
    return {
      output: JSON.stringify({
        k: this.k,
        document_ids: documents.map((d) => d.id),
        scores: Object.fromEntries(documents.map((d) => [d.id, d.score])),
        query_tokens: trace.query_tokens,
      }),
    };
  }
}
