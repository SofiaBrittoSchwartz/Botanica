@today @todo
Feature: Add a plant with a care schedule
  As a new Botanica user
  I want to add a plant I own and how often it needs care
  So that it shows up in Today when it's due

  Scenario: Add a plant from the catalogue
    Given the catalogue has these plants: "Monstera", "Snake Plant", "Golden Pothos"
    And today is "2026-12-07"
    When I add "Monstera" as a plant I own
    And I accept the suggested schedule "Check water every 7 days"
    Then "Monstera" is saved on this device
    And Today shows "Check if Monstera is thirsty" on "2026-12-14"

  Scenario: Adjust the suggested schedule
    Given the catalogue has these plants: "Monstera", "Snake Plant", "Golden Pothos"
    When I add "Snake Plant" as a plant I own
    And I change the schedule to "Check water every 21 days"
    Then the next "Check water" for "Snake Plant" is 21 days from today
