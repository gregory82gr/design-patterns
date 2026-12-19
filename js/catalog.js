/* Catalog of every pattern the school covers or plans to cover.
   A pattern becomes "available" when a module in js/patterns/ registers it. */
window.DPS = window.DPS || {};

DPS.sections = [
  {
    id: 'uml',
    title: 'UML Diagrams',
    subtitle: 'The visual language every other section uses',
    blurb: 'All 14 diagrams of UML 2.5: what each one shows, how to read and draw it, and how it maps to C#. Start here if the arrows and boxes in the pattern pages are new to you.',
    color: 'sky',
    groups: [
      {
        name: 'Structure diagrams',
        patterns: [
          ['uml-class', 'Class Diagram', 'The types in a system, their members and the relationships between them.'],
          ['uml-object', 'Object Diagram', 'A snapshot of the objects that exist at one moment and how they are linked.'],
          ['uml-package', 'Package Diagram', 'How the model is grouped into namespaces or projects and how the groups depend on each other.'],
          ['uml-component', 'Component Diagram', 'Replaceable parts of a system and the interfaces they provide and require.'],
          ['uml-composite', 'Composite Structure Diagram', 'The internal parts of one class or component, their ports and connectors.'],
          ['uml-deployment', 'Deployment Diagram', 'Where the software runs: machines, containers, artifacts and the links between them.'],
          ['uml-profile', 'Profile Diagram', 'Stereotypes and tagged values that extend UML for a specific platform or domain.']
        ]
      },
      {
        name: 'Behavior diagrams',
        patterns: [
          ['uml-usecase', 'Use Case Diagram', 'Who uses the system and which goals they reach with it.'],
          ['uml-activity', 'Activity Diagram', 'A workflow or algorithm as a flow of actions, decisions and parallel branches.'],
          ['uml-state', 'State Machine Diagram', 'The states an object can be in and the events that move it between them.']
        ]
      },
      {
        name: 'Interaction diagrams',
        patterns: [
          ['uml-sequence', 'Sequence Diagram', 'The messages objects exchange over time to carry out one scenario.'],
          ['uml-communication', 'Communication Diagram', 'The same messages as a sequence diagram, drawn on the links between objects.'],
          ['uml-timing', 'Timing Diagram', 'How the state of one or more objects changes along a time axis, with exact timings.'],
          ['uml-interaction-overview', 'Interaction Overview Diagram', 'An activity diagram whose nodes are whole interactions: the big picture of a scenario.']
        ]
      }
    ]
  },
  {
    id: 'solid',
    title: 'SOLID Principles',
    subtitle: 'The foundations every pattern builds on',
    blurb: 'Five principles of object-oriented design that explain why patterns look the way they do: what makes code rigid, fragile and hard to reuse, and how to avoid it.',
    color: 'rose',
    groups: [
      {
        name: 'Principles',
        patterns: [
          ['srp', 'Single Responsibility (SRP)', 'A module should be responsible to one, and only one, actor: it should have one reason to change.'],
          ['ocp', 'Open/Closed (OCP)', 'Software entities should be open for extension but closed for modification.'],
          ['lsp', 'Liskov Substitution (LSP)', 'Subtypes must be usable through their base type without the caller noticing.'],
          ['isp', 'Interface Segregation (ISP)', 'Clients should not be forced to depend on methods they do not use.'],
          ['dip', 'Dependency Inversion (DIP)', 'High-level policy should not depend on low-level details; both should depend on abstractions.']
        ]
      }
    ]
  },
  {
    id: 'gof',
    title: 'Gang of Four',
    subtitle: 'The 23 classic patterns, and how they combine',
    blurb: 'Creational, structural and behavioral patterns from "Design Patterns: Elements of Reusable Object-Oriented Software" (1994), written in modern C#.',
    color: 'indigo',
    groups: [
      {
        name: 'Creational',
        patterns: [
          ['abstract-factory', 'Abstract Factory', 'Create families of related objects without naming their concrete classes.'],
          ['builder', 'Builder', 'Construct a complex object step by step and separate construction from representation.'],
          ['factory-method', 'Factory Method', 'Let subclasses decide which concrete class to instantiate.'],
          ['prototype', 'Prototype', 'Create new objects by cloning an existing instance.'],
          ['singleton', 'Singleton', 'Ensure a class has exactly one instance with a global access point.']
        ]
      },
      {
        name: 'Structural',
        patterns: [
          ['adapter', 'Adapter', 'Convert one interface into another that clients expect.'],
          ['bridge', 'Bridge', 'Decouple an abstraction from its implementation so both can vary.'],
          ['composite', 'Composite', 'Treat individual objects and trees of objects uniformly.'],
          ['decorator', 'Decorator', 'Attach extra behavior to an object dynamically by wrapping it.'],
          ['facade', 'Facade', 'Offer one simple interface to a complex subsystem.'],
          ['flyweight', 'Flyweight', 'Share fine-grained objects to support large numbers efficiently.'],
          ['proxy', 'Proxy', 'Provide a stand-in that controls access to another object.']
        ]
      },
      {
        name: 'Behavioral',
        patterns: [
          ['chain-of-responsibility', 'Chain of Responsibility', 'Pass a request along a chain of handlers until one handles it.'],
          ['command', 'Command', 'Turn a request into an object so it can be queued, logged or undone.'],
          ['interpreter', 'Interpreter', 'Represent a grammar and interpret sentences in it.'],
          ['iterator', 'Iterator', 'Traverse a collection without exposing its representation.'],
          ['mediator', 'Mediator', 'Centralize complex communication between objects.'],
          ['memento', 'Memento', 'Capture and restore an object\u2019s state without breaking encapsulation.'],
          ['observer', 'Observer', 'Notify many dependents automatically when one object changes.'],
          ['state', 'State', 'Let an object change its behavior when its internal state changes.'],
          ['strategy', 'Strategy', 'Define a family of interchangeable algorithms and pick one at runtime.'],
          ['template-method', 'Template Method', 'Define an algorithm skeleton and let subclasses fill in steps.'],
          ['visitor', 'Visitor', 'Add operations to an object structure without changing its classes.']
        ]
      },
      {
        name: 'Patterns in combination (advanced)',
        patterns: [
          ['combo-mvc', 'MVC: Observer + Composite + Strategy', 'Observer keeps views in sync, Composite nests them, Strategy lets a controller handle input.'],
          ['combo-tree-ops', 'Composite + Iterator + Visitor', 'Composite builds a tree, Iterator walks it, Visitor adds operations to it.'],
          ['combo-undo', 'Command + Memento: undo and redo', 'Command records what was done; Memento restores state when the inverse is hard to compute.'],
          ['combo-factories', 'Abstract Factory + Factory Method + Prototype + Singleton', 'A family of factories built from factory methods or prototypes, each living once.'],
          ['combo-pipeline', 'Decorator + Chain of Responsibility: middleware', 'Each step wraps the next (Decorator) and may stop the request (Chain); a Builder assembles them.'],
          ['combo-expressions', 'Interpreter + Composite + Visitor: expression trees', 'A grammar as a Composite tree, evaluated by Interpreter and transformed by Visitors.'],
          ['combo-state-flyweight', 'State + Flyweight', 'State objects with no per-object data, shared by thousands of contexts.'],
          ['combo-event-bus', 'Mediator + Observer: event bus', 'A central bus (Mediator) built on subscriber lists (Observer).'],
          ['combo-builder-composite', 'Builder + Composite', 'A fluent Builder that hides how a Composite tree is assembled.'],
          ['combo-proxy-decorator', 'Proxy + Decorator: same shape, different intent', 'Two wrappers that look identical in UML, and how they stack.']
        ]
      }
    ]
  },
  {
    id: 'architectural',
    title: 'Architectural',
    subtitle: 'How to shape a whole application',
    blurb: 'Patterns that organize the layers and responsibilities of an application: UI patterns, layering and data flow.',
    color: 'teal',
    groups: [
      {
        name: 'Presentation',
        patterns: [
          ['mvc', 'MVC', 'Model-View-Controller, as used by ASP.NET Core MVC.'],
          ['mvp', 'MVP', 'Model-View-Presenter for testable, passive views.'],
          ['mvvm', 'MVVM', 'Model-View-ViewModel with data binding (WPF, MAUI, Avalonia).']
        ]
      },
      {
        name: 'Application structure',
        patterns: [
          ['layered', 'Layered (N-tier)', 'Separate presentation, business and data access layers.'],
          ['clean', 'Clean / Onion Architecture', 'Point dependencies inward toward the domain.'],
          ['hexagonal', 'Hexagonal (Ports & Adapters)', 'Isolate the core from infrastructure through ports.'],
          ['vertical-slice', 'Vertical Slice', 'Organize code by feature instead of by layer.'],
          ['cqrs', 'CQRS', 'Separate the write model (commands) from the read model (queries).'],
          ['event-sourcing', 'Event Sourcing', 'Store state as a sequence of events.'],
          ['repository', 'Repository & Unit of Work', 'Abstract persistence behind collection-like interfaces.']
        ]
      }
    ]
  },
  {
    id: 'microservices',
    title: 'Microservices',
    subtitle: 'Patterns for distributed systems that keep working',
    blurb: 'Coordinating services, keeping data consistent and surviving failures: sagas, outbox, inbox, retries and more.',
    color: 'amber',
    groups: [
      {
        name: 'Coordination',
        patterns: [
          ['saga-orchestration', 'Saga (Orchestration)', 'A central orchestrator drives each step and its compensation.'],
          ['saga-choreography', 'Saga (Choreography)', 'Services react to each other\u2019s events with no central brain.'],
          ['api-gateway', 'API Gateway / BFF', 'One entry point that routes and aggregates requests.']
        ]
      },
      {
        name: 'Reliable messaging',
        patterns: [
          ['outbox', 'Transactional Outbox', 'Save data and outgoing messages in one transaction.'],
          ['inbox', 'Inbox / Idempotent Consumer', 'Process each incoming message exactly once.'],
          ['dead-letter', 'Dead Letter Queue', 'Park messages that keep failing for later inspection.']
        ]
      },
      {
        name: 'Resilience',
        patterns: [
          ['retry', 'Retry with Backoff', 'Retry transient failures with growing delays and jitter.'],
          ['circuit-breaker', 'Circuit Breaker', 'Stop calling a failing dependency until it recovers.'],
          ['bulkhead', 'Bulkhead', 'Isolate resources so one failure can\u2019t sink everything.'],
          ['timeout', 'Timeout & Fallback', 'Bound waiting time and degrade gracefully.']
        ]
      }
    ]
  }
];

/* Registry filled by js/patterns/*.js */
DPS.patterns = {};
DPS.registerPattern = function (def) { DPS.patterns[def.id] = def; };

DPS.findCatalogEntry = function (id) {
  for (const s of DPS.sections)
    for (const g of s.groups)
      for (const p of g.patterns)
        if (p[0] === id) return { section: s, group: g, id: p[0], name: p[1], intent: p[2] };
  return null;
};
