@today @todo
Feature: Today view
  As a busy plant owner
  I want one calm list of what my plants need today
  So that care fits into my day instead of happening after something goes wrong

  # From the deck: "A calm Today view that turns each care task into a small, hands-on lesson."
  # No accounts: plants and schedules live on the device.

  Background:
    Given today is "2026-12-07"
    And I have these plants on this device:
      | plant         | task          | every   | last done  |
      | Monstera      | Check water   | 7 days  | 2026-11-30 |
      | Snake Plant   | Check water   | 14 days | 2026-11-30 |
      | Golden Pothos | Check light   | 30 days | 2026-11-01 |

  Scenario: Only what's due today shows up
    When I open Today
    Then I see these tasks:
      | task                           |
      | Check if Monstera is thirsty   |
      | Check Golden Pothos's light    |
    And I don't see a task for "Snake Plant"

  Scenario: Overdue tasks come first
    Given today is "2026-12-09"
    When I open Today
    Then the first task is "Check Golden Pothos's light"
    And it is marked "2 days late"

  Scenario: A calm empty state when nothing is due
    Given every task has been done today
    When I open Today
    Then I see the message "Nothing to do today. Your plants are happy."
