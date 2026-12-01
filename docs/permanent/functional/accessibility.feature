Feature: Accessibility

  @rule:accessibility.announced
  Rule: Screen-reader users hear each new result or message, and every key has a spoken name

    @scn-pending:accessibility.result-announced
    Scenario Outline: A new result or message is announced
      Given a fresh calculator
      When the user enters "<calculation>"
      Then a screen reader announces "<announcement>"

      Examples:
        | calculation | announcement         |
        | 6 × 7 =     | 42                   |
        | 8 ÷ 0 =     | Can't divide by zero |

    @scn-pending:accessibility.key-names
    Scenario Outline: Keys have spoken names
      Given a fresh calculator
      Then the <key> key is named "<name>"

      Examples:
        | key    | name           |
        | ÷      | divide         |
        | ×      | multiply       |
        | −      | minus          |
        | +      | plus           |
        | =      | equals         |
        | ±      | plus or minus  |
        | %      | percent        |
        | delete | delete         |
        | clear  | clear          |
