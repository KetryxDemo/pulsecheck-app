Feature: Sync resume without data loss
  An interrupted sync resumes from the last confirmed recording; idempotent
  keys mean retries can neither lose nor duplicate records on the server.

  @tests:PC-16
  Scenario: Interrupted sync resumes without loss or duplication
    Given 5 pending recordings on the device
    When sync is interrupted after 2 uploads
    Then the server holds 2 recordings
    When sync runs again to completion
    Then the server holds 5 recordings
    And no recording appears on the server more than once
