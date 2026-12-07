Feature: My Garden
  As a plant owner
  I want to keep the plants I own in one place
  So that I can manage their care

  Background:
    Given the catalogue has these plants: "Monstera", "Snake Plant", "Golden Pothos"

  Scenario: Add a plant to my garden
    Given I am signed in
    When I open Botanica
    And I add "Monstera" to my garden
    And I go to My Garden
    Then my garden shows "Monstera"

  Scenario: My Garden needs an account
    When I go straight to My Garden
    Then I am sent to the login page
