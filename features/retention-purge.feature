Feature: Recording retention purge
  Recordings and derived data are deleted from the device 90 days after
  capture. The purge runs at most once per day, never deletes recordings that
  have not synced to the cloud, and writes a purge summary to the event log.

  @tests:PC-8
  Scenario: Purge removes only synced recordings past 90 days, once per day
    Given local recordings aged 89, 90, and 91 days, where the 91-day recording set includes one unsynced recording
    When the retention purge runs
    Then the synced recordings older than 90 days are deleted
    And the 89-day recording is retained
    And the unsynced 91-day recording is retained
    And the event log records a purge summary with the count and date range
    When the retention purge runs again on the same day
    Then no additional recordings are deleted
