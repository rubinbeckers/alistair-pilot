Feature: Correcting entries

  @rule:editing.delete-last
  Rule: Delete removes the last character of the number being entered, and does nothing to a result or an operator

    @scn-pending:editing.delete-last-digit
    Scenario: Delete removes the last digit
      Given the user has entered "123"
      When the user deletes
      Then the display shows "12"

    @scn-pending:editing.delete-to-zero
    Scenario: Deleting the only digit leaves zero
      Given the user has entered "7"
      When the user deletes
      Then the display shows "0"

    @scn-pending:editing.delete-after-result-ignored
    Scenario: Delete does nothing to a result
      Given the user has entered "2 + 3 ="
      When the user deletes
      Then the display shows "5"

    @scn-pending:editing.delete-after-operator-ignored
    Scenario: Delete does nothing straight after an operator
      Given the user has entered "12 +"
      When the user deletes
      Then the expression line shows "12 +"
      And the plus operator shows as selected

  @rule:editing.replace-operator
  Rule: An operator pressed straight after another replaces it

    @scn-pending:editing.operator-replaced
    Scenario: A second operator replaces the first
      Given a fresh calculator
      When the user enters "2 + × 3 ="
      Then the expression line shows "2 × 3 ="
      And the display shows "6"

  @rule:editing.clear
  Rule: Clear always returns the calculator to a fresh start

    @scn-pending:editing.clear-resets
    Scenario: Clear returns to a fresh start in the middle of a calculation
      Given the user has entered "1250 + 34.5"
      When the user clears
      Then the display shows "0"
      And the expression line is empty

    @scn-pending:editing.clear-after-error
    Scenario: Clear removes the division-by-zero message
      Given the user has entered "8 ÷ 0 ="
      When the user clears
      Then the display shows "0"

  @rule:editing.change-sign
  Rule: Changing the sign flips the number being entered or the result just shown

    @scn-pending:editing.sign-of-entry
    Scenario: Changing the sign flips the number being entered
      Given the user has entered "25"
      When the user changes the sign
      Then the display shows "−25"

    @scn-pending:editing.sign-of-result
    Scenario: Changing the sign flips the result just shown
      Given the user has entered "6 × 7 ="
      When the user changes the sign
      Then the display shows "−42"

    @scn-pending:editing.sign-before-digits
    Scenario: Changing the sign before typing a number starts it as negative
      Given the user has entered "10 ×"
      When the user changes the sign
      Then the display shows "−0"

    @scn-pending:editing.negative-number-in-calculation
    Scenario: A number started as negative counts as negative in the calculation
      Given a fresh calculator
      When the user enters "10 × ± 4 ="
      Then the display shows "−40"
