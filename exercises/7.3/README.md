# Exercise 7.3

A fork pull request changes `scripts/normalize-results.mjs` and asks a maintainer to run the live evaluation with an OpenRouter secret.

1. Describe the safe workflow. Which checks may run on the fork's code, and which may not?
2. Why does `pull_request_target` not make the fork's script safe to run with the secret?
3. A GitHub-hosted live job fails at the first request with a connection error to `127.0.0.1:11434`. List two causes and the step that exposes each.
