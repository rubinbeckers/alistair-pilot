Feature: Keyboard

  @rule:keyboard.mirrors-keypad
  Rule: Every on-screen key except sign change has a keyboard equivalent that does the same thing and shows that key as pressed

    @scn-pending:keyboard.type-calculation
    Scenario Outline: A calculation can be typed on the keyboard
      Given a fresh calculator
      When the user types "<typed>" on the keyboard
      Then the display shows "<result>"

      Examples:
        | typed                | result |
        | 84.60/3 Enter        | 28.2   |
        | 2+3*4=               | 14     |
        | 100-37 Enter         | 63     |
        | 1,5*2 Enter          | 3      |
        | 200-10% Enter        | 180    |

    @scn-pending:keyboard.escape-clears
    Scenario: Escape clears the calculator
      Given the user has entered "1250 + 34.5"
      When the user presses Escape
      Then the display shows "0"
      And the expression line is empty

    @scn-pending:keyboard.backspace-deletes
    Scenario: Backspace deletes the last digit
      Given the user has entered "123"
      When the user presses Backspace
      Then the display shows "12"

    @scn-pending:keyboard.key-shows-pressed
    Scenario: A key typed on the keyboard shows its on-screen key as pressed
      Given a fresh calculator
      When the user types "7" on the keyboard
      Then the on-screen 7 key shows as pressed
