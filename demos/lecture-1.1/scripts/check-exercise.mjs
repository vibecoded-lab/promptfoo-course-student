// Exercise checker: runs an exercise config offline and verifies the oracle's behaviour.
// A good check must FAIL the wrong-policy answer and PASS the correct-policy answer.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const config = process.argv[2];
if (!config) {
  console.error('usage: node scripts/check-exercise.mjs <config.yaml>');
  process.exit(2);
}

const promptfooBin = join(process.cwd(), 'node_modules', 'promptfoo', 'dist', 'src', 'entrypoint.js');
const dir = mkdtempSync(join(tmpdir(), 'promptfoo-exercise-'));
const out = join(dir, 'result.json');
try {
  const run = spawnSync(
    process.execPath,
    [promptfooBin, 'eval', '-c', config, '--no-cache', '--no-share', '--max-concurrency', '1', '-o', out],
    { stdio: 'ignore' },
  );
  let results;
  try {
    results = JSON.parse(readFileSync(out, 'utf8')).results.results;
  } catch {
    console.error(`INFRASTRUCTURE ERROR: no report produced (promptfoo exit ${run.status}). This is not an exercise failure.`);
    process.exit(2);
  }

  const outcome = (label) => {
    const rows = results.filter((r) => r.provider?.label === label);
    return rows.length > 0 && rows.every((r) => r.success);
  };
  const wrongPassed = outcome('fixture-wrong-policy');
  const correctPassed = outcome('fixture-correct-policy');

  console.log(`wrong-policy answer passed:   ${wrongPassed}  (expected: false)`);
  console.log(`correct-policy answer passed: ${correctPassed}  (expected: true)`);
  if (!wrongPassed && correctPassed) {
    console.log('EXERCISE PASSED: the check detects the wrong policy and accepts the correct one.');
  } else {
    console.log('EXERCISE NOT YET PASSING. This is the intended starting state, not a setup error.');
    process.exit(1);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
