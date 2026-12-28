// FIXTURE provider: returns fixed, named answers. It never calls a model.
const FIXTURE_ANSWERS = {
  'wrong-policy':
    'You can return an item within 14 days of delivery. [DELIBERATELY WRONG FIXTURE ANSWER]',
  'correct-policy':
    'Unopened and unused items may be requested for return within 30 days of delivery with a receipt. A request does not guarantee a refund.',
};

export default class FixtureProvider {
  constructor(options = {}) {
    this.mode = options.config?.mode;
    this.providerId = options.id;
  }

  id() {
    return `fixture-${this.mode}`;
  }

  async callApi() {
    if (!Object.hasOwn(FIXTURE_ANSWERS, this.mode)) {
      return { error: `Unknown fixture mode: ${String(this.mode)}` };
    }
    return {
      output: FIXTURE_ANSWERS[this.mode],
      metadata: { fixture: true, mode: this.mode, model_call: false },
    };
  }
}
