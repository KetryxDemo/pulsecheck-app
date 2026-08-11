Feature: AFib classification
  The classifier labels each accepted 30-second recording as suspected AFib,
  normal sinus rhythm, or inconclusive.

  @tests:PC-3
  Scenario: Irregular rhythm without P waves is classified as suspected AFib
    Given a recording with mean heart rate 88, RR irregularity 0.72, and absent P waves
    When the recording is classified
    Then the classification is "afib"

  @tests:PC-3
  Scenario: Out-of-range heart rates are classified as inconclusive
    Given a recording with mean heart rate 45, RR irregularity 0.10, and present P waves
    When the recording is classified
    Then the classification is "inconclusive"
    Given a recording with mean heart rate 160, RR irregularity 0.10, and present P waves
    When the recording is classified
    Then the classification is "inconclusive"
