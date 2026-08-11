// Cloud sync with idempotent resume. Each recording is keyed by
// deviceId + captureTimestamp so an interrupted sync can retry without
// losing or duplicating records on the server.

export class SyncEngine {
  constructor(server) {
    this.server = server; // { upload(key, recording) -> Promise<void> }
  }

  key(recording) {
    return `${recording.deviceId}:${recording.captureTimestamp}`;
  }

  // Syncs pending recordings; on interruption, already-confirmed records stay
  // confirmed and the rest remain pending. Returns count of confirmed uploads.
  async sync(recordings, { failAfter = Infinity } = {}) {
    let confirmed = 0;
    for (const rec of recordings) {
      if (rec.synced) continue;
      if (confirmed >= failAfter) {
        throw new SyncInterrupted(confirmed);
      }
      await this.server.upload(this.key(rec), rec);
      rec.synced = true;
      confirmed += 1;
    }
    return confirmed;
  }
}

export class SyncInterrupted extends Error {
  constructor(confirmed) {
    super(`sync interrupted after ${confirmed} uploads`);
    this.confirmed = confirmed;
  }
}
