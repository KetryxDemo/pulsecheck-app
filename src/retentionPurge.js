// Local data retention: purge recordings older than the retention window.
// Runs at most once per calendar day; never deletes recordings that have not
// synced to the cloud; writes a purge summary to the event log.

export const RETENTION_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

export class RetentionPurge {
  constructor(store, eventLog, retentionDays = RETENTION_DAYS) {
    this.store = store;       // { list() -> [{captureTimestamp, synced}], remove(rec) }
    this.eventLog = eventLog; // { append(entry) }
    this.retentionDays = retentionDays;
    this.lastRunDay = null;
  }

  // now: epoch ms (injected for testability)
  run(now) {
    const today = Math.floor(now / DAY_MS);
    if (this.lastRunDay === today) {
      return { ran: false, reason: 'already-ran-today' };
    }
    this.lastRunDay = today;

    const cutoff = now - this.retentionDays * DAY_MS;
    const purged = [];
    for (const rec of this.store.list()) {
      const age = new Date(rec.captureTimestamp).getTime();
      if (age < cutoff && rec.synced) {
        this.store.remove(rec);
        purged.push(rec);
      }
    }
    if (purged.length) {
      const times = purged.map(r => r.captureTimestamp).sort();
      this.eventLog.append({
        type: 'retention-purge',
        count: purged.length,
        from: times[0],
        to: times[times.length - 1],
      });
    }
    return { ran: true, purgedCount: purged.length };
  }
}
