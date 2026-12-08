const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');

function readLock(workflow) {
  return readFileSync(join(__dirname, '..', '.github', 'workflows', `${workflow}.lock.yml`), 'utf8');
}

test('ci-triage accepts CI runs from any PR head branch', () => {
  // Match just the workflow_run stanza in the generated YAML, not other triggers.
  const trigger = readLock('ci-triage').match(/^on:\n(?:^ +[^\n]*\n)*?^ {2}workflow_run:\n((?:^ {4}[^\n]*\n)*)/m);
  assert.ok(trigger, 'ci-triage must trigger on workflow_run');
  assert.doesNotMatch(trigger[1], /^ {4}branches:/m);
});

for (const workflow of ['ci-triage', 'queue-triage']) {
  test(`${workflow} does not hardcode the App bot`, () => {
    assert.ok(!readLock(workflow).includes('cgwaltersbot[bot]'), 'use the repository App bot variable');
  });
}
