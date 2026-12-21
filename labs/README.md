# Labs

Real .NET 8 solutions for the **Labs** section of [Design Patterns School](https://gregory82gr.github.io/design-patterns/#/labs).

Each lab is a project in sprints. Every sprint folder contains:

| Folder | What it is |
| --- | --- |
| `starter/` | Where you work: the code you inherit, plus two test projects. |
| `solution/` | The reference solution. It is also the next sprint's starter. |
| `README.md` | The ticket and acceptance criteria. The app has the full sprint: diagnosis, design, hints and review. |

The two test projects have different jobs:

- `*.Tests` is the **regression suite** (characterization tests and the specs of earlier sprints). It is green when you start and must stay green.
- `*.Spec` is **this sprint's specification**. On the starter it is red; usually it does not even compile, because it uses types you have not created yet.

```bash
cd labs/01-cafe/sprint-1-testable/starter
dotnet test Cafe.Tests   # green
dotnet test Cafe.Spec    # red until you finish the sprint
```

## Projects

| Project | Level | Sprints | Practices |
| --- | --- | --- | --- |
| [01-cafe](01-cafe) Brew & Byte | Junior | 5 | SRP, DIP, Strategy, Decorator, Observer, Factory Method |
| [02-quill](02-quill) Quill editor | Intermediate | 5 | Composite, Visitor, Iterator, Command, Memento, Prototype |
| [03-shop](03-shop) Northwind e-shop | Advanced | 6 | Clean Architecture, aggregates, CQRS, Outbox, Saga, Circuit Breaker |
| [04-assistant](04-assistant) Lumen support assistant | Advanced (AI) | 5 | IChatClient, structured output, RAG, tool calling with approval, evaluation, token budget, tracing |
| [05-qubit](05-qubit) Qubit lab, a quantum simulator | Advanced (quantum) | 5 | Complex amplitudes, state vectors, Command, Builder, Visitor, Composite, quantum modules, Decorator, readout mitigation, a hybrid loop |

Requirements: .NET 8 SDK or later. `Directory.Build.props` in this folder sets the target framework and nullable reference types for every lab.
