Feature: Re-record prompt after inconclusive results
  An inconclusive result prompts one immediate re-record; two consecutive
  inconclusive results advise the user to retry later, never a third attempt.

  @tests:PC-5
  Scenario: One inconclusive result prompts an immediate re-record
    Given a fresh recording session
    When an inconclusive classification is received
    Then the user is prompted to "re-record-now"
    When a second inconclusive classification is received
    Then the user is prompted to "retry-later"
    When a third inconclusive classification is received
    Then no immediate re-record prompt is offered
