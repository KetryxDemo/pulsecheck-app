Feature: Offline recording queue
  Recordings captured offline are queued locally; the queue holds at least
  200 recordings and blocks new recordings instead of dropping queued data.

  @tests:PC-15
  Scenario: Recordings queue while offline and the full queue blocks new captures
    Given an offline queue with capacity 200
    When 200 recordings are captured offline
    Then all 200 recordings are queued
    When one more recording is captured offline
    Then the recording is rejected with reason "queue-full"
    And the queue still holds 200 recordings
