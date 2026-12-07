Feature: Plant care info
  As a plant owner
  I want to see what a plant needs
  So that I learn how to care for it while I care for it

  Background:
    Given the catalogue has these plants: "Monstera", "Snake Plant", "Golden Pothos"

  Scenario: Open a plant's care snapshot
    When I open Botanica
    And I open the plant "Monstera"
    Then I see the care snapshot with water "Average" and light "Part shade"
