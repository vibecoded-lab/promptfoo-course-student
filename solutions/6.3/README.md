# Solution 6.3

The generator is one of three roles. The target (`targets`) and the grader (`defaultTest.options.provider`) must also be set to local providers, and the plugin itself must generate locally.
Checks: (1) set `PROMPTFOO_DISABLE_REMOTE_GENERATION=1` and confirm generation completes with `--strict` and nonzero counts; (2) read the resolved providers in the generated file and the generation report. The switch is not an egress firewall, so do not claim an air-gapped scan.
3 plugins x 6 tests = 18 requested cases, three times the cap.
