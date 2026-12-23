/* Catalog of every pattern the school covers or plans to cover.
   A pattern becomes "available" when a module in js/patterns/ registers it. */
window.DPS = window.DPS || {};

DPS.appInfo = { version: '3.40', author: 'Agathangelidis Grigorios', authorPage: 'https://leanpub.com/u/grigorios-kyriakos-agathangelidis', updated: 'December 2026', repo: 'https://github.com/gregory82gr/design-patterns' };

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
      },
      {
        name: 'From principles to practice',
        patterns: [
          ['dependency-injection', 'Dependency injection and lifetimes', 'Constructor injection, the DI container, and when to use transient, scoped or singleton.']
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
          ['factory-method', 'Factory Method', 'Let subclasses decide which concrete class to instantiate.'],
          ['singleton', 'Singleton', 'Ensure a class has exactly one instance with a global access point.'],
          ['builder', 'Builder', 'Construct a complex object step by step and separate construction from representation.'],
          ['prototype', 'Prototype', 'Create new objects by cloning an existing instance.'],
          ['abstract-factory', 'Abstract Factory', 'Create families of related objects without naming their concrete classes.']
        ]
      },
      {
        name: 'Structural',
        patterns: [
          ['facade', 'Facade', 'Offer one simple interface to a complex subsystem.'],
          ['adapter', 'Adapter', 'Convert one interface into another that clients expect.'],
          ['decorator', 'Decorator', 'Attach extra behavior to an object dynamically by wrapping it.'],
          ['proxy', 'Proxy', 'Provide a stand-in that controls access to another object.'],
          ['composite', 'Composite', 'Treat individual objects and trees of objects uniformly.'],
          ['bridge', 'Bridge', 'Decouple an abstraction from its implementation so both can vary.'],
          ['flyweight', 'Flyweight', 'Share fine-grained objects to support large numbers efficiently.']
        ]
      },
      {
        name: 'Behavioral',
        patterns: [
          ['strategy', 'Strategy', 'Define a family of interchangeable algorithms and pick one at runtime.'],
          ['template-method', 'Template Method', 'Define an algorithm skeleton and let subclasses fill in steps.'],
          ['observer', 'Observer', 'Notify many dependents automatically when one object changes.'],
          ['command', 'Command', 'Turn a request into an object so it can be queued, logged or undone.'],
          ['iterator', 'Iterator', 'Traverse a collection without exposing its representation.'],
          ['state', 'State', 'Let an object change its behavior when its internal state changes.'],
          ['chain-of-responsibility', 'Chain of Responsibility', 'Pass a request along a chain of handlers until one handles it.'],
          ['memento', 'Memento', 'Capture and restore an object\u2019s state without breaking encapsulation.'],
          ['mediator', 'Mediator', 'Centralize complex communication between objects.'],
          ['interpreter', 'Interpreter', 'Represent a grammar and interpret sentences in it.'],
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
          ['aggregates', 'Aggregates: who guards the rules?', 'Invariants, the aggregate root and its boundary: the domain words the next patterns use.'],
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
    blurb: 'Coordinating services, keeping data consistent and surviving failures: gateways, timeouts, retries, caching, outbox, sagas and more.',
    color: 'amber',
    groups: [
      {
        name: 'Foundations',
        patterns: [
          ['monolith-to-services', 'From monolith to services', 'Why a growing system is split, what it costs, and why it then needs patterns.']
        ]
      },
      {
        name: 'Entry point',
        patterns: [
          ['api-gateway', 'API Gateway / BFF', 'One entry point that routes and aggregates requests.']
        ]
      },
      {
        name: 'Resilience',
        patterns: [
          ['timeout', 'Timeout & Fallback', 'Bound waiting time and degrade gracefully.'],
          ['retry', 'Retry with Backoff', 'Retry transient failures with growing delays and jitter.'],
          ['circuit-breaker', 'Circuit Breaker', 'Stop calling a failing dependency until it recovers.'],
          ['bulkhead', 'Bulkhead', 'Isolate resources so one failure can\u2019t sink everything.']
        ]
      },
      {
        name: 'Data access',
        patterns: [
          ['cache-aside', 'Cache-Aside', 'Look in the cache first, load from the database on a miss.']
        ]
      },
      {
        name: 'Reliable messaging',
        patterns: [
          ['messaging-basics', 'Messaging basics', 'Brokers, queues, topics and acknowledgements, and why a message can arrive twice.'],
          ['outbox', 'Transactional Outbox', 'Save data and outgoing messages in one transaction.'],
          ['inbox', 'Inbox / Idempotent Consumer', 'Process each incoming message exactly once.'],
          ['dead-letter', 'Dead Letter Queue', 'Park messages that keep failing for later inspection.']
        ]
      },
      {
        name: 'Coordination',
        patterns: [
          ['saga-orchestration', 'Saga (Orchestration)', 'A central orchestrator drives each step and its compensation.'],
          ['saga-choreography', 'Saga (Choreography)', 'Services react to each other\u2019s events with no central brain.']
        ]
      },
      {
        name: 'Deployment and migration',
        patterns: [
          ['sidecar', 'Sidecar', 'Run supporting features in a helper process beside each service.'],
          ['strangler-fig', 'Strangler Fig', 'Replace a legacy system piece by piece behind a fa\u00E7ade.']
        ]
      }
    ]
  },
  {
    id: 'ai',
    title: 'AI Patterns',
    subtitle: 'From how a language model works to agents in production',
    blurb: 'Large language models, retrieval (RAG) and agents, taught from zero in five levels. Every idea starts with an everyday picture, then something you can see or play with, and only then the real term. Math stays in optional boxes, and in an optional last part for those who want to know why it works.',
    color: 'violet',
    groups: [
      {
        name: 'Level 0 \u00B7 Circle 0: The core, thinking in numbers (start here)',
        patterns: [
          ['ai-numbers', 'Describing things with numbers', 'One number puts a thing on a line, two on a map, three in a 3D space you can turn.'],
          ['ai-vectors', 'Vectors: arrows made of numbers', 'Length, direction, adding and subtracting arrows, all in 3D.'],
          ['ai-similarity', 'How alike are two things?', 'Distance, angle, dot product and cosine similarity, by moving points in 3D.'],
          ['ai-dimensions', 'From 3 to 1,000 dimensions', 'Why the same math works when the space can no longer be drawn.'],
          ['ai-probabilities', 'From scores to probabilities', 'Shares, softmax and a spinning wheel: how scores become a fair random pick.']
        ]
      },
      {
        name: 'Level 0 \u00B7 Circle 1: Text becomes numbers',
        patterns: [
          ['ai-tokens', 'Tokens: how a model reads', 'Why models read pieces of words, and why that decides cost, limits and odd mistakes.'],
          ['ai-embeddings', 'Embeddings: meaning as numbers', 'How words become points on a map, where similar meanings sit close together.']
        ]
      },
      {
        name: 'Level 0 \u00B7 Circle 2: The model',
        patterns: [
          ['ai-llm', 'What is a language model?', 'What AI, machine learning and LLMs are, and the one trick an LLM performs: guessing the next word.'],
          ['ai-attention', 'Transformers and attention', 'How a model works out which words in a sentence matter to each other.'],
          ['ai-sampling', 'Temperature and sampling', 'How the model picks one word from many, and how to make it bolder or safer.']
        ]
      },
      {
        name: 'Level 0 \u00B7 Circle 3: Training and limits',
        patterns: [
          ['ai-training', 'How a model is trained', 'Pre-training, fine-tuning and learning from human feedback, and what a model learns at each stage.'],
          ['ai-context', 'The context window', 'The model\u2019s short-term memory: what it can see, and what falls out.'],
          ['ai-hallucination', 'Why models make things up', 'Where confident wrong answers come from, and the first defenses against them.'],
          ['ai-beyond', 'Beyond the basic LLM', 'Mixture of experts, reasoning models, images and diffusion: the variations you will hear about.'],
          ['ai-checkpoint', 'Level 0 checkpoint', 'Follow one answer from your question to the last word, then test everything from Level 0.']
        ]
      },
      {
        name: 'Level 1 \u00B7 The LLM as a component',
        patterns: [
          ['ai-calling', 'Calling a model from C#', 'Chat messages, roles, options and streaming with Microsoft.Extensions.AI.'],
          ['ai-prompting', 'Prompt patterns', 'Instructions, few-shot examples and step-by-step reasoning that survive new inputs.'],
          ['ai-structured', 'Structured output', 'Make the model answer in JSON your code can trust.'],
          ['ai-function-calling', 'Function calling', 'Let the model ask your code to run a function with arguments.'],
          ['ai-l1-checkpoint', 'Level 1 checkpoint', 'One support feature built with all four patterns, what is still missing, and a test on all of Level 1.']
        ]
      },
      {
        name: 'Level 2 \u00B7 Knowledge and context: RAG',
        patterns: [
          ['ai-rag', 'Retrieval-augmented generation', 'Look facts up first, then let the model answer from them.'],
          ['ai-chunking', 'Chunking and indexing', 'Cut documents into pieces that retrieval can find.'],
          ['ai-vector-search', 'Vector search', 'Find the chunks closest in meaning to a question.'],
          ['ai-hybrid-search', 'Hybrid search and reranking', 'Combine keyword and vector search, then put the best results first.'],
          ['ai-graphrag', 'GraphRAG', 'Retrieve through a graph of entities and relations.'],
          ['ai-rag-vs-finetune', 'RAG or fine-tuning?', 'When to give the model facts and when to change the model.'],
          ['ai-caching-routing', 'Semantic caching and model routing', 'Reuse answers to similar questions and send each request to the right model.'],
          ['ai-guardrails', 'Guardrails', 'Check what goes into the model and what comes out.'],
          ['ai-l2-checkpoint', 'Level 2 checkpoint', 'One question through a complete RAG pipeline, and a test on all of Level 2.']
        ]
      },
      {
        name: 'Level 3 \u00B7 Agents',
        patterns: [
          ['ai-tool-use', 'Tool use and the agent loop', 'A model that acts, observes the result and decides again.'],
          ['ai-react', 'ReAct', 'Interleave reasoning and actions.'],
          ['ai-memory', 'Agent memory', 'Short-term, long-term and shared memory for agents.'],
          ['ai-planning', 'Planning and reflection', 'Make a plan, check the work, try again.'],
          ['ai-workflows', 'The five workflows', 'Prompt chaining, routing, parallelization, orchestrator-workers and evaluator-optimizer.'],
          ['ai-multi-agent', 'Multi-agent systems', 'Several specialized agents that hand work to each other.'],
          ['ai-hitl', 'Human in the loop', 'Ask a person before an action that can\u2019t be undone.'],
          ['ai-agentic-rag', 'Agentic RAG', 'An agent that decides what to look up and when.'],
          ['ai-l3-checkpoint', 'Level 3 checkpoint', 'One support assistant built from every agent pattern, and a test on all of Level 3.']
        ]
      },
      {
        name: 'Level 4 \u00B7 In production (LLMOps)',
        patterns: [
          ['ai-evaluation', 'Evaluation', 'Measure answer quality with test sets, metrics and model judges.'],
          ['ai-tracing', 'Tracing and observability', 'See every prompt, tool call and token of a request.'],
          ['ai-cost', 'Cost and latency', 'Budgets, caching and smaller models where they are enough.'],
          ['ai-security', 'Security and prompt injection', 'When a document tells your agent what to do.'],
          ['ai-l4-checkpoint', 'Level 4 checkpoint', 'The production loop, the whole journey from Level 0, and a final test.']
        ]
      },
      {
        name: 'Under the hood \u00B7 The math, for the curious (optional)',
        optional: true, // not counted in progress or in the mixed test
        patterns: [
          ['ai-math-vectors', 'Vectors and matrices', 'Why the cosine measures an angle, and how tables of numbers turn a word into a vector and move it.'],
          ['ai-math-probability', 'Probability and softmax', 'Why softmax uses e, what temperature really divides, and why long chains of guesses are fragile.'],
          ['ai-math-attention', 'The math of attention', 'Where queries, keys and values come from, why the scores are scaled, and what a long prompt costs.'],
          ['ai-math-learning', 'Loss and gradient descent', 'How surprise becomes one number, and how slopes say which way to turn every knob.'],
          ['ai-math-backprop', 'Backpropagation', 'How one error at the end is shared out fairly among all the weights.'],
          ['ai-math-search', 'Search and statistics', 'Rare words, fast search, and how far you can trust a score from a small test set.']
        ]
      }
    ]
  },
  {
    id: 'quantum',
    title: 'Quantum Patterns',
    subtitle: 'From one qubit to the patterns of quantum algorithms',
    blurb: 'Quantum computing for software engineers and students, taught from zero in five levels. Level 0 builds the intuition in four circles: qubits as arrows you can turn, measurement, gates, entanglement, circuits and interference, then noise and real-world limits. Level 1 teaches ten algorithm patterns (nine from Leymann’s pattern language, plus the quantum Fourier transform) in four rings, from preparing states to reading the answer, and assembles Deutsch–Jozsa, Grover and Shor from them. Level 2 teaches the data encoding patterns (basis, QuAM, angle, amplitude and QRAM encoding) and the data-loading problem. Level 3 teaches the hybrid quantum-classical patterns (quantum-classic split, VQA, VQE, QAOA, warm start, quantum kernels) with real examples: the energy of hydrogen and MaxCut. Level 4 teaches the engineering and operations patterns that turn them into software: resource estimation, error mitigation, hardware selection, circuit cutting, execution and orchestration, quantum and hybrid modules. Lab 5 builds a small simulator in C# with tests. Every idea starts with an everyday picture; math stays in optional boxes, and in an optional last part for those who want to know why it works. Code in Q# and C#.',
    color: 'cyan',
    groups: [
      {
        name: 'Level 0 \u00B7 Circle 0: The core, one qubit (start here)',
        patterns: [
          ['q-bits', 'Bits and qubits', 'A qubit is an arrow whose two shadows give the chances of 0 and 1.'],
          ['q-measurement', 'Measurement: looking changes it', 'One look gives one answer and destroys the arrow; many shots reveal the chances.'],
          ['q-gates', 'Gates: turning the arrow', 'X, Z and H as mirrors, and why every gate can be undone.'],
          ['q-bloch', 'The Bloch sphere: one qubit in 3D', 'Turn a 3D ball: height gives the chances, the equator holds the phase.']
        ]
      },
      {
        name: 'Level 0 \u00B7 Circle 1: Many qubits',
        patterns: [
          ['q-registers', 'Many qubits: 2\u207F possibilities', 'Why n qubits need 2\u207F numbers, and why you still read only n bits.'],
          ['q-entanglement', 'Entanglement: linked answers', 'H plus CNOT makes a Bell pair: answers that always agree, with no hidden values.']
        ]
      },
      {
        name: 'Level 0 \u00B7 Circle 2: Circuits and interference',
        patterns: [
          ['q-circuits', 'Reading and building circuits', 'The sheet music of quantum programs, with a builder you can step through.'],
          ['q-interference', 'Interference: the real trick', 'Amplitudes add as arrows and can cancel: the engine of every algorithm.']
        ]
      },
      {
        name: 'Level 0 \u00B7 Circle 3: Limits and reality',
        patterns: [
          ['q-noise', 'Noise and error correction', 'Why small errors compound, and how many weak qubits make one strong one.'],
          ['q-speedup', 'What quantum computers are good for', 'Where speedups are proven, hoped for, or absent, and the myths.'],
          ['q-checkpoint', 'Level 0 checkpoint', 'One program from the first qubit to the last measurement, and a test on all of Level 0.']
        ]
      },
      {
        name: 'Level 1 \u00B7 Ring 1: Preparing states',
        patterns: [
          ['q-initialization', 'Initialization (state preparation)', 'Bring the register into the state an algorithm starts from.'],
          ['q-uniform', 'Uniform superposition', 'Put every possible input into play with equal amplitude.'],
          ['q-entangle', 'Creating entanglement', 'Link qubits on purpose: Bell and GHZ states as building blocks.']
        ]
      },
      {
        name: 'Level 1 \u00B7 Ring 2: Asking the question',
        patterns: [
          ['q-oracle', 'Oracle (black box)', 'Hide the problem inside a reversible operation the algorithm can query.'],
          ['q-function-table', 'Function table', 'Compute f(x) for every x in superposition at once.'],
          ['q-uncompute', 'Uncompute', 'Clean up helper qubits so they don\u2019t spoil interference.']
        ]
      },
      {
        name: 'Level 1 \u00B7 Ring 3: Steering amplitudes',
        patterns: [
          ['q-phase-shift', 'Phase shift (phase kickback)', 'Mark good answers with a phase instead of a value.'],
          ['q-amplification', 'Amplitude amplification (Grover)', 'Grow the amplitude of the marked answers step by step.']
        ]
      },
      {
        name: 'Level 1 \u00B7 Ring 4: Reading the answer',
        patterns: [
          ['q-qft', 'Quantum Fourier transform', 'Turn hidden periods into readable answers: the heart of Shor.'],
          ['q-verify', 'Speedup via verifying', 'Guess quantumly, check classically.'],
          ['q-l1-checkpoint', 'Level 1 checkpoint', 'Deutsch\u2013Jozsa and Grover assembled from the patterns.']
        ]
      },
      {
        name: 'Level 2 \u00B7 Ring 1: Numbers as bit strings',
        patterns: [
          ['q-basis-encoding', 'Basis encoding', 'Numbers as bit strings of qubits, one qubit per bit.'],
          ['q-quam-encoding', 'QuAM encoding: a data set in superposition', 'Every record of a data set in one register at once.']
        ]
      },
      {
        name: 'Level 2 \u00B7 Ring 2: Numbers as angles',
        patterns: [
          ['q-angle-encoding', 'Angle encoding', 'Values as rotation angles, one qubit per feature (or two with dense encoding).']
        ]
      },
      {
        name: 'Level 2 \u00B7 Ring 3: Numbers as amplitudes',
        patterns: [
          ['q-amplitude-encoding', 'Amplitude encoding', '2\u207F values in the amplitudes of n qubits, at a price.']
        ]
      },
      {
        name: 'Level 2 \u00B7 Ring 4: Getting data in',
        patterns: [
          ['q-loading', 'QRAM encoding and the data-loading problem', 'Why getting data in can cancel the speedup, and what a QRAM would change.'],
          ['q-l2-checkpoint', 'Level 2 checkpoint', 'Choose an encoding for three real problems.']
        ]
      },
      {
        name: 'Level 3 \u00B7 Ring 1: Splitting the work',
        patterns: [
          ['q-split', 'Quantum-classic split', 'Run only what needs a QPU on the QPU; everything else stays classical.']
        ]
      },
      {
        name: 'Level 3 \u00B7 Ring 2: Circuits that learn',
        patterns: [
          ['q-vqa', 'Variational quantum algorithm (VQA)', 'A classical optimizer tunes the angles of a short circuit.'],
          ['q-vqe', 'Variational quantum eigensolver (VQE)', 'Find the lowest energy of a molecule: hydrogen, from counts alone.']
        ]
      },
      {
        name: 'Level 3 \u00B7 Ring 3: Optimizing',
        patterns: [
          ['q-qaoa', 'QAOA (alternating operator ansatz)', 'Approximate answers to optimization problems such as MaxCut.'],
          ['q-warm-start', 'Warm start', 'Begin from a good classical guess.']
        ]
      },
      {
        name: 'Level 3 \u00B7 Ring 4: Learning from data',
        patterns: [
          ['q-kernel', 'Quantum kernel estimator', 'Let a QPU measure similarity for a classical classifier.'],
          ['q-l3-checkpoint', 'Level 3 checkpoint', 'The family tree of hybrid patterns, and choosing one for three projects.']
        ]
      },
      {
        name: 'Level 4 \u00B7 Ring 1: Counting the cost',
        patterns: [
          ['q-resources', 'Resource estimation', 'Know the logical and physical qubits and the time a program needs before you run it.']
        ]
      },
      {
        name: 'Level 4 \u00B7 Ring 2: Living with noise',
        patterns: [
          ['q-mitigation', 'Error mitigation', 'Correct readout and gate errors in the statistics.']
        ]
      },
      {
        name: 'Level 4 \u00B7 Ring 3: Fitting the machine',
        patterns: [
          ['q-hardware-selection', 'Quantum hardware selection', 'Choose the machine that fits the circuit, from current device data.'],
          ['q-circuit-cutting', 'Circuit cutting', 'Split a circuit that is too big for one QPU, and glue the results back together.']
        ]
      },
      {
        name: 'Level 4 \u00B7 Ring 4: Shipping it',
        patterns: [
          ['q-orchestration', 'Orchestrated execution', 'Five execution patterns, from one circuit to a whole workflow.'],
          ['q-module', 'Quantum module and hybrid module', 'Package quantum code behind a clean classical interface.'],
          ['q-l4-checkpoint', 'Level 4 checkpoint', 'From a pattern to a running quantum service.']
        ]
      },
      {
        name: 'Under the hood \u00B7 The math, for the curious (optional)',
        optional: true, // not counted in progress or in the mixed test
        patterns: [
          ['q-math-space', 'The space a qubit lives in', 'Complex numbers, kets and Hilbert space: what the arrow of a qubit really is.'],
          ['q-math-measure', 'Measurement and collapse', 'The two rules of measurement, why the order of questions matters, and what is still debated.'],
          ['q-math-gates', 'Gates as matrices', 'How to read the table of a gate, why it can be undone, and why a circuit is one table.'],
          ['q-math-bell', 'Entanglement and Bell\u2019s test', 'How two qubits share one list, and the game that rules out hidden answers.'],
          ['q-math-teleport', 'Teleportation', 'Moving a state with a Bell pair and two ordinary bits, and why it is not faster than light.'],
          ['q-math-grover', 'The geometry of Grover', 'A search among a million items as one arrow turned by two mirrors.'],
          ['q-math-shor', 'Fourier, periods and Shor', 'How a rhythm becomes a peak, a peak a period, and a period the factors of a number.'],
          ['q-math-security', 'Security, today and tomorrow', 'What Shor breaks, what stays safe, post-quantum cryptography and quantum key distribution.'],
          ['q-math-noise', 'Noise and energy', 'Density matrices, why energy is an average with a floor, and why noise lifts it.']
        ]
      }
    ]
  },
  {
    id: 'labs',
    title: 'Labs',
    subtitle: 'Real projects that combine every section',
    blurb: 'Five projects of growing difficulty, each in sprints: a ticket, smelly code you inherit, a design to reach, real .NET solutions with failing tests, and a senior\u2019s review. You write the code.',
    color: 'lime',
    groups: [
      {
        name: 'Lab 1 \u00B7 Brew & Byte caf\u00E9 (junior)',
        patterns: [
          ['lab-cafe', 'Brew & Byte: the project', 'Grow an untestable till into a design that welcomes change.'],
          ['cafe-1', 'Sprint 1: Make it testable', 'Pull the hidden clock and file system out of a god class.'],
          ['cafe-2', 'Sprint 2: Discounts keep changing', 'Each promotion becomes a strategy; the calculator stops changing.'],
          ['cafe-3', 'Sprint 3: The summer menu', 'Extras that change price, description and allergens, as decorators.'],
          ['cafe-4', 'Sprint 4: Everybody wants to know', 'Publish orders to independent listeners; one failure breaks nothing.'],
          ['cafe-5', 'Sprint 5: A second shop', 'Factory methods decide what each branch is made of.']
        ]
      },
      {
        name: 'Lab 2 \u00B7 Quill document editor (intermediate)',
        patterns: [
          ['lab-quill', 'Quill: the project', 'Turn a list of marked-up lines into a document model with undo.'],
          ['quill-1', 'Sprint 1: From lines to a tree', 'Model sections, paragraphs and images as a composite.'],
          ['quill-2', 'Sprint 2: Export everywhere', 'HTML, Markdown and statistics without touching the nodes.'],
          ['quill-3', 'Sprint 3: Walk the tree', 'Lazy traversals, a table of contents and early exit.'],
          ['quill-4', 'Sprint 4: Undo everything', 'Commands, macros and snapshots that undo and redo correctly.'],
          ['quill-5', 'Sprint 5: Templates', 'Deep copies with fresh identities.']
        ]
      },
      {
        name: 'Lab 3 \u00B7 Northwind e-shop to microservices (advanced)',
        patterns: [
          ['lab-shop', 'Northwind: the project', 'Take a monolith to services that survive failures.'],
          ['shop-1', 'Sprint 1: Draw the boundaries', 'Clean Architecture, with the dependency rule enforced by tests.'],
          ['shop-2', 'Sprint 2: Protect the invariants', 'An order aggregate, repositories and a unit of work.'],
          ['shop-3', 'Sprint 3: Split reads from writes', 'CQRS with a read model updated from domain events.'],
          ['shop-4', 'Sprint 4: Two services, no lost messages', 'Transactional outbox and idempotent consumers.'],
          ['shop-5', 'Sprint 5: A distributed checkout', 'An orchestrated saga with compensation.'],
          ['shop-6', 'Sprint 6: When payment is down', 'Retries, backoff and a circuit breaker, tested with a fake clock.']
        ]
      },
      {
        name: 'Lab 4 \u00B7 Lumen support assistant with AI (advanced)',
        patterns: [
          ['lab-assistant', 'Lumen: the project', 'Grow a single prompt into RAG, then an agent, then a system you can measure and trust.'],
          ['assistant-1', 'Sprint 1: A prompt you can test', 'The model behind IChatClient, rules apart from customer text, a fake model.'],
          ['assistant-2', 'Sprint 2: Fields, not prose', 'Structured output, checked in code, with a retry and a safe fallback.'],
          ['assistant-3', 'Sprint 3: Answer from our policies', 'RAG with embeddings, numbered sources and a citation check.'],
          ['assistant-4', 'Sprint 4: An agent that can\u2019t be talked into harm', 'Tools, a step budget and approval, against an injected document.'],
          ['assistant-5', 'Sprint 5: Measure, limit, watch', 'Evaluations in CI, a token budget, traces and an output guard.']
        ]
      },
      {
        name: 'Lab 5 · Qubit lab: a quantum simulator in C# (advanced)',
        patterns: [
          ['lab-qsim', 'Qubit lab: the project', 'Grow a state-vector simulator with tests: one qubit, gates, entanglement, Grover, a hybrid loop.'],
          ['qsim-1', 'Sprint 1: One honest qubit', 'Complex amplitudes, gates as matrices, randomness you can control.'],
          ['qsim-2', 'Sprint 2: Many qubits', 'A state vector, CNOT and entanglement, twenty qubits without a giant matrix.'],
          ['qsim-3', 'Sprint 3: Circuits as data', 'Command, Builder and Visitor: build, run, invert, count and draw circuits.'],
          ['qsim-4', 'Sprint 4: Algorithm patterns as modules', 'Oracles, diffusion, Grover and Deutsch\u2013Jozsa built from their inputs.'],
          ['qsim-5', 'Sprint 5: Noise, mitigation and a hybrid loop', 'Readout noise as a decorator, mitigation, and a variational loop.']
        ]
      }
    ]
  }
];

/* The scenarios are in js/theory.js (SOLID), js/challenges.js (Architectural, Microservices) and js/app.js (Gang of Four). */
DPS.challenges = {
  solid: { title: 'Spot the violation', lead: 'Each scenario describes real code. Which SOLID principle does it violate most directly?' },
  gof: { title: 'Which pattern fits?', lead: 'Read a real-world scenario and pick the right pattern.' },
  architectural: { title: 'Which pattern fits?', lead: 'Three short rounds of real situations, from easy to hard, with hints.' },
  microservices: { title: 'Which pattern fits?', lead: 'Three short rounds of real situations, from easy to hard, with hints.' }
};

/* Registry: js/pages.js fills it with a stub for every page; the page's own file replaces the stub. */
DPS.patterns = {};
DPS.registerPattern = function (def) { DPS.patterns[def.id] = def; };

/* Pages that are not counted in progress or asked about in the mixed test. */
DPS.isOptional = id => !!DPS.findCatalogEntry(id).group.optional;

DPS.findCatalogEntry = function (id) {
  for (const s of DPS.sections)
    for (const g of s.groups)
      for (const p of g.patterns)
        if (p[0] === id) return { section: s, group: g, id: p[0], name: p[1], intent: p[2] };
  return null;
};
