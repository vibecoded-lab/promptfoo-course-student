# Solution 7.3

1. Run only the secret-free pull-request checks on the fork's code. Review the change, merge it into the trusted branch, and only then start the manual live job from `main`. The local-runner Ollama route needs no secret at all.
2. `pull_request_target` runs in the context of the base repository, with its secrets and write token available. If the job then checks out and executes the fork's code, that code can read the secret. The event name does not make unreviewed code trustworthy.
3. (a) Ollama was never installed or started on the runner: the "Start Ollama" or "Wait for the service" step exposes it with `service_unreachable`. (b) The service is up but the model was not pulled: "Verify the model is installed" reports `model_missing`. (A third: the job assumed the instructor's machine, which a hosted runner cannot reach.)
