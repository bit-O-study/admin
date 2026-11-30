const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { videoProgress } = require('./video-progress.cjs');
test('live counts, missing/corrupt data, process exit and no private fields', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'video-progress-'));
  try {
    assert.deepEqual(videoProgress(root), { available: false });
    const dir = root + '/health-video/tools/media/imports/all-remaining-20261116';
    fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(root + '/video-control');
    const batch = { totalExercises: 1351, baselineReviewed: 504, entries: Array.from({ length: 847 }, (_, i) => ({ status: i < 176 ? 'registered-local' : 'pending' })) };
    fs.writeFileSync(dir + '/batch.json', JSON.stringify(batch));
    fs.writeFileSync(root + '/video-control/status.json', JSON.stringify({ status: 'running', pid: 42, updatedAt: new Date().toISOString(), log: 'private', error: 'private' }));
    let result = videoProgress(root, () => true);
    assert.equal(result.percent, 50.3); assert.equal(result.reviewed, 680); assert.equal(result.remaining, 671); assert.equal(result.state, 'running'); assert.equal(result.log, undefined); assert.equal(result.error, undefined);
    assert.equal(videoProgress(root, () => false).state, 'interrupted');
    batch.entries.forEach(x => x.status = 'registered-local'); fs.writeFileSync(dir + '/batch.json', JSON.stringify(batch));
    result = videoProgress(root); assert.equal(result.percent, 100); assert.equal(result.remaining, 0);
    fs.writeFileSync(dir + '/batch.json', '{'); assert.deepEqual(videoProgress(root), { available: false });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('waiting statuses distinguish a live heartbeat, exited worker and intentional retry cooldown', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'video-waiting-'));
  const now = Date.parse('2026-11-30T05:00:00Z');
  try {
    const dir = root + '/health-video/tools/media/imports/all-remaining-20261116';
    fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(root + '/video-control');
    fs.writeFileSync(dir + '/batch.json', JSON.stringify({ totalExercises: 2, baselineReviewed: 1, entries: [{ status: 'pending' }] }));
    const state = (worker, alive = true) => {
      fs.writeFileSync(root + '/video-control/status.json', JSON.stringify(worker));
      return videoProgress(root, () => alive, now);
    };
    for (const status of ['running', 'between-iterations', 'waiting-integration', 'waiting-assignment']) {
      const worker = { status, pid: 42, updatedAt: new Date(now - 15_000).toISOString(), token: 'private' };
      assert.equal(state(worker).state, status);
      assert.equal(state(worker, false).state, 'interrupted');
      for (const pid of [0, -42, null, '42']) assert.equal(state({ ...worker, pid }).state, 'interrupted');
      for (const updatedAt of [null, 'invalid', new Date(now - 120_001).toISOString(), new Date(now + 30_001).toISOString()]) {
        assert.equal(state({ ...worker, updatedAt }).state, 'heartbeat-stale');
      }
      assert.equal(state(worker).token, undefined);
      assert.equal(state(worker).reviewed, 1);
    }
    const retry = { status: 'waiting-retry', pid: 42, updatedAt: new Date(now - 10 * 60_000).toISOString(), nextRetryAt: new Date(now + 20 * 60_000).toISOString() };
    assert.equal(state(retry, false).state, 'waiting-retry');
    assert.equal(state({ ...retry, nextRetryAt: new Date(now).toISOString() }, false).state, 'retry-overdue');
    for (const nextRetryAt of [null, 'invalid', new Date(now + 24 * 60 * 60_000).toISOString()]) assert.equal(state({ ...retry, nextRetryAt }, false).state, 'unknown');
    assert.equal(state({ status: 'unrecognized' }).state, 'unknown');
    assert.equal(state({ status: 'blocked' }, false).state, 'blocked');
    assert.equal(state({ status: 'complete' }, false).state, 'complete');
    const token = '11111111-1111-4111-8111-111111111111', other = '22222222-2222-4222-8222-222222222222';
    const waiting = { status: 'waiting-integration', pid: 42, updatedAt: new Date(now).toISOString(), integrationRequest: { token } };
    const importer = { token, pid: 43, childPid: 44, status: 'running', updatedAt: new Date(now).toISOString(), error: 'private' };
    const putImporter = value => fs.writeFileSync(root + '/video-control/local-import-status.json', JSON.stringify(value));
    putImporter(importer); assert.equal(state(waiting).state, 'integrating');
    assert.equal(videoProgress(root, pid => pid !== 44, now).state, 'waiting-integration');
    putImporter({ ...importer, token: other }); assert.equal(state(waiting).state, 'waiting-integration');
    putImporter({ ...importer, childPid: null }); assert.equal(state(waiting).state, 'waiting-integration');
    putImporter({ ...importer, updatedAt: new Date(now - 120_001).toISOString() }); assert.equal(state(waiting).state, 'waiting-integration');
    putImporter({ ...importer, status: 'failed-preserve-boundary' }); assert.equal(state(waiting).state, 'integration-blocked');
    putImporter({ ...importer, status: 'exited-needs-independent-verification', exitCode: 0 }); assert.equal(state(waiting).state, 'waiting-integration');
    putImporter({ ...importer, status: 'exited-needs-independent-verification', exitCode: 1 }); assert.equal(state(waiting).state, 'integration-blocked');
    putImporter({ ...importer, token: other });
    fs.writeFileSync(root + '/video-control/local-import-startup-' + token + '.json', JSON.stringify({ token, status: 'startup-failed', childStarted: false, updatedAt: new Date(now).toISOString(), error: 'private' }));
    assert.equal(state(waiting).state, 'integration-blocked');
    putImporter(importer); assert.equal(state(waiting).state, 'integrating');
    assert.equal(state(waiting).error, undefined);
    fs.writeFileSync(root + '/video-control/local-import-status.json', '{');
    fs.writeFileSync(root + '/video-control/local-import-startup-' + token + '.json', '{');
    assert.equal(state(waiting).state, 'waiting-integration');
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
