// PulseCheck rhythm classifier (demo model).
// Classifies a 30-second single-lead ECG recording as suspected AFib,
// normal sinus rhythm, or inconclusive.

export const LABELS = Object.freeze({
  AFIB: 'afib',
  NSR: 'normal-sinus-rhythm',
  INCONCLUSIVE: 'inconclusive',
});

const HR_MIN = 50;
const HR_MAX = 150;

// recording: { meanHeartRate, rrIrregularity (0..1), pWavesPresent (bool) }
export function classify(recording) {
  const { meanHeartRate, rrIrregularity, pWavesPresent } = recording;
  if (meanHeartRate < HR_MIN || meanHeartRate > HR_MAX) {
    return LABELS.INCONCLUSIVE;
  }
  if (rrIrregularity >= 0.5 && !pWavesPresent) {
    return LABELS.AFIB;
  }
  if (rrIrregularity < 0.2 && pWavesPresent) {
    return LABELS.NSR;
  }
  return LABELS.INCONCLUSIVE;
}
