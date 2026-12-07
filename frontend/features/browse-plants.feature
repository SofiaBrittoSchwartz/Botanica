Feature: Browse the plant catalogue
  As a plant owner
  I want to browse and search plants
  So that I can find care info for the plants I own

  Background:
    Given the catalogue has these plants: "Monstera", "Snake Plant", "Golden Pothos"

  Scenario: See every plant on the home page
    When I open Botanica
    Then I see the plants "Monstera", "Snake Plant", "Golden Pothos"

  Scenario: Search narrows the list
    When I open Botanica
    And I search for "snake"
    Then I see only the plant "Snake Plant"

  Scenario: Search with no matches
    When I open Botanica
    And I search for "cactus"
    Then I see the message "No plants found."
