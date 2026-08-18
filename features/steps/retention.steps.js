import assert from 'node:assert/strict';
import { Given, When, Then } from '@cucumber/cucumber';
import { RetentionPurge } from '../../src/retentionPurge.js';

const DAY_MS = 24 * 60 * 60 * 1000;
// Fixed reference clock so scenario results are deterministic.
const NOW = new Date('2026-08-01T12:00:00Z').getTime();

function recordingAgedDays(days, synced) {
  return {
    captureTimestamp: new Date(NOW - days * DAY_MS).toISOString(),
    synced,
    ageDays: days,
  };
}

Given('local recordings aged 89, 90, and 91 days, where the 91-day recording set includes one unsynced recording',
  function () {
    this.recordings = [
      recordingAgedDays(89, true),
      recordingAgedDays(90, true),
      recordingAgedDays(91, true),
      recordingAgedDays(91, false),
    ];
    const self = this;
    this.storeApi = {
      list() { return [...self.recordings]; },
      remove(rec) { self.recordings = self.recordings.filter(r => r !== rec); },
    };
    this.eventLog = { entries: [], append(e) { this.entries.push(e); } };
    this.purge = new RetentionPurge(this.storeApi, this.eventLog);
  });

When('the retention purge runs', function () {
  this.firstRun = this.purge.run(NOW);
});

Then('the synced recordings older than 90 days are deleted', function () {
  assert.ok(this.firstRun.ran);
  const synced91 = this.recordings.filter(r => r.ageDays === 91 && r.synced);
  assert.equal(synced91.length, 0, 'synced 91-day recording should be purged');
});

Then('the 89-day recording is retained', function () {
  assert.equal(this.recordings.filter(r => r.ageDays === 89).length, 1);
});

Then('the unsynced 91-day recording is retained', function () {
  assert.equal(this.recordings.filter(r => r.ageDays === 91 && !r.synced).length, 1);
});

Then('the event log records a purge summary with the count and date range', function () {
  const entry = this.eventLog.entries.find(e => e.type === 'retention-purge');
  assert.ok(entry, 'purge summary missing from event log');
  assert.ok(entry.count >= 1);
  assert.ok(entry.from && entry.to);
});

When('the retention purge runs again on the same day', function () {
  this.countBefore = this.recordings.length;
  this.secondRun = this.purge.run(NOW + 60 * 1000);
});

Then('no additional recordings are deleted', function () {
  assert.equal(this.secondRun.ran, false);
  assert.equal(this.recordings.length, this.countBefore);
});
