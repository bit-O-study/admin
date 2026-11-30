const fs = require('node:fs');
function read(file) { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
function videoProgress(base = 'C:/Users/pc/agent-workspace', alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } }, now = Date.now()) {
  try {
    const batch = read(`${base}/health-video/tools/media/imports/all-remaining-20261116/batch.json`);
    const completed = batch.entries.filter(x => x.status === 'registered-local').length;
    const total = batch.totalExercises, reviewed = batch.baselineReviewed + completed;
    if (!Number.isInteger(total) || total <= 0 || !Number.isInteger(reviewed) || reviewed < 0 || reviewed > total || batch.baselineReviewed + batch.entries.length !== total) throw Error('Invalid counts');
    let worker = {}; try { worker = read(`${base}/video-control/status.json`); } catch { /* Counts remain available without worker state. */ }
    const activeStates = ['running', 'between-iterations', 'waiting-integration', 'waiting-assignment'];
    const states = [...activeStates, 'waiting-retry', 'complete', 'blocked', 'failed', 'stopped', 'prepared-awaiting-release'];
    let state = states.includes(worker.status) ? worker.status : 'unknown';
    if (activeStates.includes(state)) {
      if (!Number.isInteger(worker.pid) || worker.pid <= 0 || !alive(worker.pid)) state = 'interrupted';
      else {
        const updated = typeof worker.updatedAt === 'string' ? Date.parse(worker.updatedAt) : NaN;
        if (!Number.isFinite(updated) || updated > now + 30_000 || now - updated > 120_000) state = 'heartbeat-stale';
      }
    }
    // Retry cooldown intentionally exits the worker; PID liveness is not a retry signal.
    if (state === 'waiting-retry') {
      const updated = typeof worker.updatedAt === 'string' ? Date.parse(worker.updatedAt) : NaN;
      const retry = typeof worker.nextRetryAt === 'string' ? Date.parse(worker.nextRetryAt) : NaN;
      if (!Number.isFinite(updated) || !Number.isFinite(retry) || updated > now + 30_000 || retry <= updated || retry - updated > 31 * 60_000) state = 'unknown';
      else if (retry <= now) state = 'retry-overdue';
    }
    if (state === 'waiting-integration' && /^[a-f0-9-]{36}$/.test(worker.integrationRequest?.token || '')) {
      const token = worker.integrationRequest.token;
      let importer = {}, startup = {};
      try { importer = read(`${base}/video-control/local-import-status.json`); } catch { /* Optional evidence. */ }
      try { startup = read(`${base}/video-control/local-import-startup-${token}.json`); } catch { /* Optional evidence. */ }
      const at = typeof importer.updatedAt === 'string' ? Date.parse(importer.updatedAt) : NaN;
      const startupAt = typeof startup.updatedAt === 'string' ? Date.parse(startup.updatedAt) : NaN;
      const matching = importer.token === token;
      if (matching && importer.status === 'running' && Number.isFinite(at) && at <= now + 30_000 && now - at <= 120_000 && [importer.pid, importer.childPid].every(pid => Number.isSafeInteger(pid) && pid > 0 && alive(pid))) state = 'integrating';
      else if (matching && (['failed-preserve-boundary', 'boundary-lost'].includes(importer.status) || (importer.status === 'exited-needs-independent-verification' && Number.isInteger(importer.exitCode) && importer.exitCode !== 0))) state = 'integration-blocked';
      else if (startup.token === token && startup.status === 'startup-failed' && startup.childStarted === false && Number.isFinite(startupAt) && startupAt <= now + 30_000 && (!matching || !Number.isFinite(at) || startupAt >= at)) state = 'integration-blocked';
    }
    return { available: true, total, reviewed, remaining: total - reviewed, percent: Math.round(reviewed / total * 1000) / 10, batchCompleted: completed, batchTotal: batch.entries.length, state, updatedAt: typeof worker.updatedAt === 'string' && Number.isFinite(Date.parse(worker.updatedAt)) ? worker.updatedAt : null };
  } catch { return { available: false }; }
}
module.exports = { videoProgress };
