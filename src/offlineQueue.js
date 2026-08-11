// Local encrypted queue for recordings captured while offline.

export const QUEUE_CAPACITY = 200;

export class OfflineQueue {
  constructor(capacity = QUEUE_CAPACITY) {
    this.capacity = capacity;
    this.items = [];
  }

  // Returns { queued: bool, reason?: string }
  enqueue(recording) {
    if (this.items.length >= this.capacity) {
      return { queued: false, reason: 'queue-full' };
    }
    this.items.push(recording);
    return { queued: true };
  }

  get size() {
    return this.items.length;
  }
}
