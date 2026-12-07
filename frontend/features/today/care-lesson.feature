@today @todo
Feature: Every reminder is a small lesson
  As a plant owner who is still learning
  I want each task to teach me how to do it
  So that I learn what a plant needs while caring for it, not after it's sick

  # The deck's insight: "The knowledge arrives too late." MVP lessons: water and light.

  Background:
    Given today is "2026-12-07"
    And I have these plants on this device:
      | plant    | task        | every  | last done  |
      | Monstera | Check water | 7 days | 2026-11-30 |

  Scenario: A water task teaches the finger test
    When I open Today
    And I open the task "Check if Monstera is thirsty"
    Then I see the lesson "Finger test"
    And the lesson says to push a finger about 2 inches into the soil
    And the lesson says how much water a Monstera needs

  Scenario: The lesson ends in the same Done button
    When I open the task "Check if Monstera is thirsty"
    Then I can tap Done from the lesson

  Scenario: Not thirsty yet
    When I open the task "Check if Monstera is thirsty"
    And I answer "Soil is still damp"
    Then the task moves to "2026-12-09"
    And I see why: "Wait until the top 2 inches are dry"
