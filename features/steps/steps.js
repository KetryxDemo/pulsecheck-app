import assert from 'node:assert/strict';
import { Given, When, Then } from '@cucumber/cucumber';
import { classify } from '../../src/classifier.js';
import { RecordingSession } from '../../src/recordingSession.js';
import { OfflineQueue } from '../../src/offlineQueue.js';
import { SyncEngine, SyncInterrupted } from '../../src/syncEngine.js';

// --- Classification ---

Given('a recording with mean heart rate {int}, RR irregularity {float}, and {word} P waves',
  function (hr, irregularity, pWaves) {
    this.recording = {
      meanHeartRate: hr,
      rrIrregularity: irregularity,
      pWavesPresent: pWaves === 'present',
    };
  });

When('the recording is classified', function () {
  this.label = classify(this.recording);
});

Then('the classification is {string}', function (expected) {
  assert.equal(this.label, expected);
});

// --- Re-record prompting ---

Given('a fresh recording session', function () {
  this.session = new RecordingSession();
});

When('an inconclusive classification is received', function () {
  this.prompt = this.session.onResult('inconclusive');
});

When('a second inconclusive classification is received', function () {
  this.prompt = this.session.onResult('inconclusive');
});

When('a third inconclusive classification is received', function () {
  this.prompt = this.session.onResult('inconclusive');
});

Then('no immediate re-record prompt is offered', function () {
  assert.notEqual(this.prompt, 're-record-now');
});

Then('the user is prompted to {string}', function (expected) {
  assert.equal(this.prompt, expected);
});

// --- Offline queue ---

Given('an offline queue with capacity {int}', function (capacity) {
  this.queue = new OfflineQueue(capacity);
});

When('{int} recordings are captured offline', function (count) {
  this.results = [];
  for (let i = 0; i < count; i++) {
    this.results.push(this.queue.enqueue({ id: `rec-${i}` }));
  }
});

Then('all {int} recordings are queued', function (count) {
  assert.equal(this.results.length, count);
  assert.ok(this.results.every(r => r.queued));
  assert.equal(this.queue.size, count);
});

When('one more recording is captured offline', function () {
  this.lastResult = this.queue.enqueue({ id: 'rec-overflow' });
});

Then('the recording is rejected with reason {string}', function (reason) {
  assert.equal(this.lastResult.queued, false);
  assert.equal(this.lastResult.reason, reason);
});

Then('the queue still holds {int} recordings', function (count) {
  assert.equal(this.queue.size, count);
});

// --- Sync resume ---

Given('{int} pending recordings on the device', function (count) {
  this.recordings = Array.from({ length: count }, (_, i) => ({
    deviceId: 'PCW-0042',
    captureTimestamp: `2026-08-10T12:0${i}:00Z`,
    synced: false,
  }));
  this.server = {
    store: new Map(),
    uploads: [],
    async upload(key, rec) {
      this.uploads.push(key);
      this.store.set(key, rec);
    },
  };
  this.engine = new SyncEngine(this.server);
});

When('sync is interrupted after {int} uploads', async function (n) {
  try {
    await this.engine.sync(this.recordings, { failAfter: n });
    assert.fail('expected sync to be interrupted');
  } catch (err) {
    assert.ok(err instanceof SyncInterrupted);
  }
});

Then('the server holds {int} recordings', function (count) {
  assert.equal(this.server.store.size, count);
});

When('sync runs again to completion', async function () {
  await this.engine.sync(this.recordings);
});

Then('no recording appears on the server more than once', function () {
  const counts = {};
  for (const key of this.server.uploads) {
    counts[key] = (counts[key] || 0) + 1;
  }
  assert.ok(Object.values(counts).every(c => c === 1),
    `duplicate uploads: ${JSON.stringify(counts)}`);
});
