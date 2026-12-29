# Solution 7.5

1. With identity supplied the single reason is `critical case failed: SEC-02`. Without identity a second reason appears: the identity is incomplete, so the checks cannot be reproduced for this candidate. Either one alone is enough for HOLD.
2. The decision follows your run. Every line maps to a file: identity and counts to `provenance.json`, the gate reasons to `release.normalized.json` and the frozen manifest, the limits to the decision template.
3. Accept a justified HOLD. Example limitations: a small dataset, a judge-free evaluation, model drift, one run of one model, untested production conditions. Do not accept a recommendation that lowers the threshold or drops a case.
4. A complete submission has a clean-clone reproduction, actual reports, one investigated failure, CI evidence and the recommendation.
