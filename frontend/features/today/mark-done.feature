@today @todo
Feature: Mark a care task done
  As a busy plant owner
  I want to tap Done when I've cared for a plant
  So that Botanica schedules the next check for me

  # Core loop step 4 and 5: "Tap Done" then "Next date set, repeat"

  Background:
    Given today is "2026-12-07"
    And I have these plants on this device:
      | plant    | task        | every  | last done  |
      | Monstera | Check water | 7 days | 2026-11-30 |

  Scenario: Done sets the next date
    When I open Today
    And I tap Done on "Check if Monstera is thirsty"
    Then the task leaves my Today list
    And the next "Check water" for "Monstera" is due "2026-12-14"

  Scenario: Done is remembered without an account
    When I open Today
    And I tap Done on "Check if Monstera is thirsty"
    And I close and reopen Botanica
    Then the task is still done

  Scenario: Tasks done on time count toward the goal
    # Deck success metric: 80%+ of care tasks completed on time over 4 weeks
    Given I completed 9 of 10 tasks on time in the last 4 weeks
    When I open Today
    Then I see "90% on time this month"
