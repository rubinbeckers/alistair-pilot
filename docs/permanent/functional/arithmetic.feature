Feature: Arithmetic

  @rule:arithmetic.four-operations
  Rule: Addition, subtraction, multiplication and division give their result when the user asks for it

    @scn-pending:arithmetic.basic-operations
    Scenario Outline: Each operation gives its result
      Given a fresh calculator
      When the user enters "<calculation>"
      Then the display shows "<result>"

      Examples:
        | calculation     | result  |
        | 1250 + 34.5 =   | 1,284.5 |
        | 100 − 37 =      | 63      |
        | 12 × 7 =        | 84      |
        | 84.60 ÷ 3 =     | 28.2    |

  @rule:arithmetic.order-of-operations
  Rule: Multiplication and division come before addition and subtraction, and operations of the same rank work left to right

    @scn-pending:arithmetic.multiplication-before-addition
    Scenario: Multiplication is done before addition
      Given a fresh calculator
      When the user enters "2 + 3 × 4 ="
      Then the display shows "14"

    @scn-pending:arithmetic.same-rank-left-to-right
    Scenario Outline: Operations of the same rank work left to right
      Given a fresh calculator
      When the user enters "<calculation>"
      Then the display shows "<result>"

      Examples:
        | calculation      | result |
        | 10 − 4 − 3 =     | 3      |
        | 100 ÷ 10 ÷ 2 =   | 5      |

    @scn-pending:arithmetic.long-mixed-calculation
    Scenario: A long calculation mixes all four operations in the right order
      Given a fresh calculator
      When the user enters "8 + 6 ÷ 3 − 2 × 1.5 ="
      Then the display shows "7"

  @rule:arithmetic.expression-shown
  Rule: The expression line shows the calculation entered so far, and the operator waiting for its next number shows as selected

    @scn-pending:arithmetic.expression-while-entering
    Scenario: The expression line shows the calculation while it is entered
      Given a fresh calculator
      When the user enters "1250 + 34.5"
      Then the expression line shows "1,250 + 34.5"
      And the display shows "34.5"

    @scn-pending:arithmetic.expression-after-result
    Scenario: After the result, the expression line shows the whole calculation
      Given a fresh calculator
      When the user enters "1250 + 34.5 ="
      Then the expression line shows "1,250 + 34.5 ="
      And the display shows "1,284.5"

    @scn-pending:arithmetic.waiting-operator-selected
    Scenario: The operator waiting for its next number shows as selected
      Given a fresh calculator
      When the user enters "12 +"
      Then the plus operator shows as selected

    @scn-pending:arithmetic.operator-deselected-on-next-number
    Scenario: The selected operator clears once the next number starts
      Given the user has entered "12 +"
      When the user enters "3"
      Then no operator shows as selected

  @rule:arithmetic.exact-results
  Rule: Results are correct to 12 significant digits, without rounding artefacts or trailing zeros

    @scn-pending:arithmetic.decimals-exact
    Scenario Outline: Decimal results show without rounding artefacts
      Given a fresh calculator
      When the user enters "<calculation>"
      Then the display shows "<result>"

      Examples:
        | calculation   | result         |
        | 0.1 + 0.2 =   | 0.3            |
        | 1.10 × 3 =    | 3.3            |
        | 1 ÷ 3 =       | 0.333333333333 |
        | 2 ÷ 3 =       | 0.666666666667 |

  @rule:arithmetic.long-results
  Rule: A result too long or too small to show in full is shown in scientific notation

    @scn-pending:arithmetic.scientific-notation
    Scenario Outline: Results beyond the plain range use scientific notation
      Given a fresh calculator
      When the user enters "<calculation>"
      Then the display shows "<result>"

      Examples:
        | calculation                 | result         |
        | 123456789 × 1000000000000 = | 1.23456789e+20 |
        | 1 ÷ 10000000 =              | 1e-7           |
        | 1 ÷ 1000000 =               | 0.000001       |

  @rule:arithmetic.division-by-zero
  Rule: Dividing by zero shows a plain message instead of a result, until the user starts again

    @scn-pending:arithmetic.divide-by-zero-message
    Scenario: Dividing by zero shows a plain message
      Given a fresh calculator
      When the user enters "8 ÷ 0 ="
      Then the display shows "Can't divide by zero"

    @scn-pending:arithmetic.digit-after-error-starts-fresh
    Scenario: A digit after the message starts a fresh calculation
      Given the user has entered "8 ÷ 0 ="
      When the user enters "5 + 1 ="
      Then the display shows "6"

    @scn-pending:arithmetic.other-keys-ignored-after-error
    Scenario: Operators are ignored while the message shows
      Given the user has entered "8 ÷ 0 ="
      When the user enters "+"
      Then the display shows "Can't divide by zero"

  @rule:arithmetic.continue-from-result
  Rule: After a result, an operator continues from it and a digit starts a fresh calculation

    @scn-pending:arithmetic.operator-continues-from-result
    Scenario: An operator after a result continues from it
      Given the user has entered "6 × 7 ="
      When the user enters "+ 8 ="
      Then the expression line shows "42 + 8 ="
      And the display shows "50"

    @scn-pending:arithmetic.digit-after-result-starts-fresh
    Scenario: A digit after a result starts a fresh calculation
      Given the user has entered "6 × 7 ="
      When the user enters "5 + 1 ="
      Then the display shows "6"

  @rule:arithmetic.incomplete-input
  Rule: Missing or trailing parts of a calculation are filled in or ignored rather than causing an error

    @scn-pending:arithmetic.operator-first-uses-zero
    Scenario: An operator before any number uses zero as the first number
      Given a fresh calculator
      When the user enters "− 5 ="
      Then the display shows "−5"

    @scn-pending:arithmetic.trailing-operator-ignored
    Scenario: Asking for the result after a trailing operator ignores the operator
      Given a fresh calculator
      When the user enters "5 + ="
      Then the display shows "5"

    @scn-pending:arithmetic.repeated-equals-changes-nothing
    Scenario: Asking for the result again changes nothing
      Given the user has entered "2 + 3 ="
      When the user enters "="
      Then the expression line shows "2 + 3 ="
      And the display shows "5"
