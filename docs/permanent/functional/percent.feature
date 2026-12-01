Feature: Percent

  @rule:percent.of-preceding-value
  Rule: After plus or minus, a percentage is taken of the value of everything before that operator

    @scn-pending:percent.add-or-subtract
    Scenario Outline: Adding or subtracting a percentage works on the value before it
      Given a fresh calculator
      When the user enters "<calculation>"
      Then the display shows "<result>"

      Examples:
        | calculation     | result |
        | 200 − 10 % =    | 180    |
        | 50 + 10 % =     | 55     |

    @scn-pending:percent.of-preceding-calculation
    Scenario: The percentage is of the whole calculation before the operator
      Given a fresh calculator
      When the user enters "20 × 3 + 10 % ="
      Then the display shows "66"

  @rule:percent.hundredth
  Rule: Anywhere else, a percentage is the number divided by 100

    @scn-pending:percent.divides-by-hundred
    Scenario Outline: A percentage elsewhere divides the number by 100
      Given a fresh calculator
      When the user enters "<calculation>"
      Then the display shows "<result>"

      Examples:
        | calculation  | result |
        | 50 × 10 % =  | 5      |
        | 25 %         | 0.25   |
