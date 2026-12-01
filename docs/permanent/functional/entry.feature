Feature: Number entry

  @rule:entry.builds-number
  Rule: Digits and a single decimal point build the number being entered, shown with thousands separators and without leading zeros

    @scn-pending:entry.thousands-separators
    Scenario: A long number is shown with thousands separators
      Given a fresh calculator
      When the user enters "1250.5"
      Then the display shows "1,250.5"

    @scn-pending:entry.leading-zeros-dropped
    Scenario: Leading zeros are dropped
      Given a fresh calculator
      When the user enters "007"
      Then the display shows "7"

    @scn-pending:entry.decimal-point-first
    Scenario: A decimal point typed first starts the number at zero
      Given a fresh calculator
      When the user enters "."
      Then the display shows "0."

    @scn-pending:entry.second-decimal-point-ignored
    Scenario: A second decimal point in the same number is ignored
      Given a fresh calculator
      When the user enters "1.5.2"
      Then the display shows "1.52"

  @rule:entry.length-limit
  Rule: A number holds at most 15 digits

    @scn-pending:entry.sixteenth-digit-ignored
    Scenario: Digits beyond the fifteenth are ignored
      Given a fresh calculator
      When the user enters "1234567890123456"
      Then the display shows "123,456,789,012,345"
