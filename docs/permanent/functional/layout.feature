Feature: Layout

  @rule:layout.fits-screen
  Rule: The display and the whole keypad fit on phone and laptop screens without scrolling or zooming

    @scn-pending:layout.no-scrolling
    Scenario Outline: The calculator fits the screen without scrolling
      Given a <screen> screen of <width> by <height>
      When the user opens the calculator
      Then the display and every key are fully visible
      And the page does not scroll

      Examples:
        | screen           | width | height |
        | phone, portrait  | 360   | 640    |
        | phone, landscape | 640   | 360    |
        | laptop           | 1280  | 800    |
