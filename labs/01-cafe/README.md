# Project 1: Brew & Byte café (junior)

You inherit the till software of a small café: one method that parses orders, prices them, applies discounts, prints the receipt, writes a log file and notifies the kitchen. It works, and every change hurts. Over five sprints you grow it into a small design that welcomes change.

| Sprint | Ticket | Focus | Difficulty |
| --- | --- | --- | --- |
| [1 Make it testable](sprint-1-testable) | Happy hour is "broken": prove it isn't | SRP, DIP, characterization tests | 2/10 |
| [2 Discounts keep changing](sprint-2-discounts) | Tuesday latte deal, no stacking | Strategy, OCP | 3/10 |
| [3 The summer menu](sprint-3-extras) | New extras and allergens | Decorator | 4/10 |
| [4 Everybody wants to know](sprint-4-listeners) | Kitchen screen, loyalty, display, email outage | Observer | 5/10 |
| [5 A second shop](sprint-5-branches) | The airport branch | Factory Method, Template Method | 6/10 |

The regression suite grows every sprint: by sprint 5, `Cafe.Tests` and `Cafe.Spec` hold 58 tests.

Full sprints with diagnosis, design diagrams, hints and code review: https://gregory82gr.github.io/design-patterns/#/labs/lab-cafe
