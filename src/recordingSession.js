// Recording session flow: re-record prompting after inconclusive results.

export class RecordingSession {
  constructor() {
    this.consecutiveInconclusive = 0;
    this.lastPrompt = null;
  }

  // Called with each classification result; returns the prompt shown to the user.
  onResult(label) {
    if (label !== 'inconclusive') {
      this.consecutiveInconclusive = 0;
      this.lastPrompt = null;
      return null;
    }
    this.consecutiveInconclusive += 1;
    if (this.consecutiveInconclusive === 1) {
      this.lastPrompt = 're-record-now';
    } else {
      // Two consecutive inconclusive results: advise retry later, never a
      // third immediate attempt.
      this.lastPrompt = 'retry-later';
    }
    return this.lastPrompt;
  }
}
