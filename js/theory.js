/* Theory and history shown on each section's Overview page.
   Block types: { title, html } | { title, timeline: [[year, html]] } | { title, classification: true } |
   { title, html, usage: { of, counts: [[patternId, developers]] }, after: html } | { title, reading: [[ref, note]] } |
   { title, scope: { intro, learn: [], later: [], read: [[ref, note]] } }, the box that opens the sections that are whole fields. */
window.DPS = window.DPS || {};

DPS.theory = {
  gof: [
    {
      title: 'What is a design pattern?',
      html: `<p>A <strong>design pattern</strong> is a named, reusable description of a solution to a problem that keeps coming back in software design. It is not a piece of code you copy and paste, and it is not a library. It is closer to a <em>recipe with a rationale</em>: it tells you which objects to create, how they relate and talk to each other, and, just as important, what you gain and what you pay by doing it that way.</p>
<p>The idea comes from architecture. Christopher Alexander wrote: <q>Each pattern describes a problem which occurs over and over again in our environment, and then describes the core of the solution to that problem, in such a way that you can use this solution a million times over, without ever doing it the same way twice.</q> The last part matters: a pattern is an <em>abstract</em> solution. Every implementation looks a little different, but the structure underneath is the same.</p>
<p>Patterns are <strong>discovered, not invented</strong>. The authors of the classic catalog did not design 23 new techniques; they noticed solutions that experienced developers were already using in many successful systems, gave them names, and documented them. That shared vocabulary is perhaps their biggest value: saying "wrap it in a decorator" communicates a whole design in four words.</p>`
    },
    {
      title: 'A short history',
      timeline: [
        ['1977', 'Christopher Alexander, Sara Ishikawa and Murray Silverstein publish <em>A Pattern Language</em>: 253 patterns for towns and buildings, from regions down to window seats.'],
        ['1987', 'Kent Beck and Ward Cunningham present <em>Using Pattern Languages for Object-Oriented Programs</em> at OOPSLA, applying Alexander\u2019s ideas to user-interface design in Smalltalk.'],
        ['1991', 'Erich Gamma\u2019s doctoral thesis on object-oriented frameworks collects many of the patterns that later appear in the book.'],
        ['1994', 'Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides publish <em>Design Patterns: Elements of Reusable Object-Oriented Software</em> (Addison-Wesley). The four authors become known as the <strong>Gang of Four (GoF)</strong>. Examples are in C++ and Smalltalk.'],
        ['1994\u2013', 'The first PLoP (Pattern Languages of Programs) conference starts a community that documents patterns for many other domains: architecture, concurrency, enterprise integration, distributed systems.'],
        ['1996', 'Peter Norvig shows that 16 of the 23 patterns become simpler or "invisible" in dynamic languages with first-class functions. Patterns start to be seen partly as a response to language limitations.'],
        ['2000s\u2013today', 'The patterns are absorbed into languages and frameworks. In .NET: C# <code>event</code> (Observer), <code>IEnumerable&lt;T&gt;</code> (Iterator), <code>Stream</code> wrappers (Decorator), delegates and lambdas (Strategy, Command), dependency injection (Factory, Singleton lifetime).']
      ]
    },
    {
      title: 'The four essential elements',
      html: `<p>The GoF book describes every pattern with the same template. Four parts are essential:</p>
<ol class="elements">
<li><strong>Name.</strong> A handle we can use in conversation and in code reviews. A good name raises the level at which we can think about a design.</li>
<li><strong>Problem.</strong> When to apply the pattern: the situation, the context, and the conditions that must hold before it makes sense.</li>
<li><strong>Solution.</strong> The elements of the design, their relationships, responsibilities and collaborations. It is a template, not a concrete implementation.</li>
<li><strong>Consequences.</strong> The results and trade-offs: flexibility, extensibility, performance, complexity. A pattern without its costs is only half described.</li>
</ol>
<p>In this school, the <em>Learn</em> tab follows the same idea: the problem, the solution, the structure (participants and collaborations), and the consequences as "when to use", "when not to use", pros and cons.</p>`
    },
    {
      title: 'How the 23 patterns are classified',
      html: `<p>The GoF classify patterns along two independent axes.</p>
<h3>1. Purpose: what does the pattern do?</h3>
<div class="purpose-grid">
<div class="purpose cat-creational"><h4>Creational</h4><p><strong>In plain English:</strong> how objects get <em>made</em>.</p><p>They abstract the process of instantiation. The rest of the system stops saying <code>new ConcreteClass()</code> and no longer depends on how its objects are created, composed and represented.</p></div>
<div class="purpose cat-structural"><h4>Structural</h4><p><strong>In plain English:</strong> how objects are <em>put together</em>.</p><p>They are called structural because they describe the <em>static structure</em> of a design: how classes and objects are composed into larger structures, like the frame of a building. Wrapping (Decorator, Proxy, Adapter), nesting (Composite) and sharing (Flyweight) are all ways of arranging parts.</p></div>
<div class="purpose cat-behavioral"><h4>Behavioral</h4><p><strong>In plain English:</strong> how objects <em>work together</em> at runtime.</p><p>They describe algorithms, the assignment of responsibilities, and the patterns of <em>communication</em> between objects: who calls whom, who decides, and how control flows. They are about the dynamics of a system, not its shape.</p></div>
</div>
<h3>2. Scope: classes or objects?</h3>
<p><strong>Class patterns</strong> work through <em>inheritance</em>. The relationship between classes is fixed at compile time. <strong>Object patterns</strong> work through <em>composition</em>: one object holds a reference to another, and the relationship can change at runtime. Only four patterns are class-scoped; most of the catalog prefers objects, which reflects the book\u2019s second principle below.</p>`
    },
    {
      title: 'The order to learn them in',
      html: `<p>You don\u2019t need all 23 at once. In the menu, each family starts with its easiest pattern and ends with its hardest, and every pattern prepares you for the ones after it.</p>
<ul>
<li><strong>Creational.</strong> Factory Method comes first: one method that decides what to create. Abstract Factory comes last, because it groups several such methods into a family.</li>
<li><strong>Structural.</strong> Facade, Adapter, Decorator and Proxy all put one object in front of others, so they are easier to tell apart when you read them together. Composite, Bridge and Flyweight need a little more thought.</li>
<li><strong>Behavioral.</strong> Strategy is the simplest and appears inside many others. State has almost the same shape, so it comes later. Interpreter and Visitor are the hardest, and you will use them least.</li>
</ul>
<p><strong>If it feels like a lot,</strong> start with six: Factory Method, Facade, Adapter, Decorator, Strategy and Observer. They are enough to follow much of the .NET code you will read. The combinations at the end of the section are for later, when the single patterns feel familiar.</p>`
    },
    {
      title: 'The catalog at a glance',
      classification: true
    },
    {
      title: 'How often each pattern is used',
      html: `<p>Nobody can measure how often each pattern is used in all the software of the world. The table shows the best answer we found that covers all 23: a survey that asked <strong>58 working developers</strong> which GoF patterns they have applied in a system at their company. <strong>67%</strong> for Singleton means that 39 of the 58 have used it. Everyone could choose several patterns, so the percentages do not add up to 100.</p>`,
      usage: {
        of: 58,
        counts: [['singleton', 39], ['factory-method', 26], ['observer', 23], ['abstract-factory', 22], ['facade', 21], ['iterator', 19], ['builder', 18], ['adapter', 17],
          ['decorator', 16], ['chain-of-responsibility', 13], ['proxy', 13], ['template-method', 13], ['composite', 12], ['strategy', 12], ['prototype', 7], ['command', 6],
          ['mediator', 6], ['state', 5], ['bridge', 4], ['interpreter', 3], ['memento', 3], ['visitor', 2], ['flyweight', 0]]
      },
      after: `<p class="muted small">Source: B. L. de Sousa, M. M. Ferreira, M. A. S. Bigonha, K. A. M. Ferreira, <a href="https://periodicos.pucminas.br/abakos/article/view/19520" target="_blank" rel="noopener">Design Patterns in Practice from the Point of View of Developers</a>, <em>Abak\u00F3s</em> 8(1), 2020, Table 3. Survey of May and June 2018, Belo Horizonte, Brazil.</p>
<h3>How to read these numbers</h3>
<ul>
<li><strong>They are a rough guide.</strong> The survey is small, comes from one city and dates from 2018. A difference of a few points, such as 22% against 21%, means nothing.</li>
<li><strong>They count people, not code.</strong> They say how many developers have used a pattern, not how often it appears in a program. A tool that looked for 12 of the patterns in 108 open-source Java projects <a href="https://sites.uom.gr/a.ampatzoglou/public_html/papers/ampatzoglou2010enase.pdf" target="_blank" rel="noopener">found Adapter most often</a>, then State and Strategy (counted together), and only then Singleton.</li>
<li><strong>They count what people noticed.</strong> A C# <code>foreach</code> uses Iterator and a lambda is often a small Strategy, but few people would tick the box for them.</li>
<li><strong>The two ends of the list look solid.</strong> In <a href="https://doi.org/10.2478/cait-2020-0046" target="_blank" rel="noopener">another 2018 survey</a>, of 65 developers in Bulgaria, Singleton and Factory Method were again the best known and most used, and Memento and Flyweight the least.</li>
<li><strong>Often used does not mean better.</strong> Singleton is first here and is also one of the most criticized patterns. Flyweight is rare because the problem it solves is rare.</li>
</ul>`
    },
    {
      title: 'Two principles behind the whole book',
      html: `<ol class="elements">
<li><strong>"Program to an interface, not an implementation."</strong> Declare variables and parameters by abstract types (interfaces or abstract classes). Clients then depend only on <em>what</em> an object can do, not on <em>which</em> class does it. In C#: <code>IShippingStrategy strategy</code> rather than <code>StandardShipping strategy</code>.</li>
<li><strong>"Favor object composition over class inheritance."</strong> Inheritance is "white-box" reuse: subclasses see the internals of their parent and are bound to it at compile time. Composition is "black-box" reuse: objects interact through interfaces and can be swapped at runtime. Most patterns in the catalog are ways of achieving flexibility through composition.</li>
</ol>
<p>Many patterns also apply a third idea that the book shows again and again: <strong>encapsulate what varies</strong>. Find the part of the design that is likely to change, and hide it behind a stable interface. Later these ideas were summarized by Robert C. Martin as the SOLID principles (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion).</p>`
    },
    {
      title: 'Patterns today: a critical view',
      html: `<ul>
<li><strong>Patterns are a response to language limits.</strong> In C# a one-method Strategy is often just a <code>Func&lt;T, TResult&gt;</code>, Iterator is <code>yield return</code>, and Observer is <code>event</code>. Knowing the pattern still helps you recognize the design behind the language feature.</li>
<li><strong>Overuse is a real risk.</strong> Adding a pattern "just in case" adds indirection and classes without benefit. Apply a pattern when the problem it solves is actually present, which is why every pattern here lists when <em>not</em> to use it.</li>
<li><strong>Singleton is controversial.</strong> It is global state in disguise, it hides dependencies and makes testing harder. In modern .NET the DI container\u2019s <code>AddSingleton</code> lifetime usually replaces the hand-written pattern.</li>
<li><strong>The vocabulary is timeless.</strong> Frameworks change; the problems of creating, composing and coordinating objects do not. That is why the 1994 names are still used daily in code reviews and documentation.</li>
</ul>`
    },
    {
      title: 'Further reading',
      reading: [
        ['Gamma, Helm, Johnson, Vlissides. <em>Design Patterns: Elements of Reusable Object-Oriented Software</em>. Addison-Wesley, 1994.', 'The original catalog.'],
        ['Alexander, Ishikawa, Silverstein. <em>A Pattern Language</em>. Oxford University Press, 1977.', 'Where the idea of patterns comes from.'],
        ['Freeman, Robson. <em>Head First Design Patterns</em>, 2nd ed. O\u2019Reilly, 2020.', 'A gentle, visual introduction.'],
        ['Norvig. <em>Design Patterns in Dynamic Languages</em>. Talk, 1996.', 'Why some patterns disappear with better language features.'],
        ['Martin. <em>Agile Software Development: Principles, Patterns, and Practices</em>. Prentice Hall, 2002.', 'SOLID principles and patterns together.']
      ]
    }
  ],

  architectural: [
    {
      title: 'What this section covers',
      scope: {
        intro: 'Software architecture is a whole profession. This section is a solid introduction to one part of it: the patterns that shape the code of a single application.',
        learn: [
          'Three ways to keep the screen apart from the logic: MVC, MVP and MVVM.',
          'How to organize an application so that its business rules don\u2019t depend on the database or the framework.',
          'When separate read and write models, or a history of events, are worth their cost.'
        ],
        later: [
          'Domain-driven design as a whole. You meet aggregates, but not how to divide a large business into bounded contexts.',
          'Architecture styles such as event-driven, microkernel and the modular monolith.',
          'The daily work of an architect: weighing performance, security and cost, and recording decisions.'
        ],
        read: [
          ['M. Richards, N. Ford. <a href="https://www.oreilly.com/library/view/fundamentals-of-software/9781098175504/" target="_blank" rel="noopener"><em>Fundamentals of Software Architecture</em></a>, 2nd ed. O\u2019Reilly, 2025.', 'The best next step: styles, trade-offs and the architect\u2019s role.'],
          ['V. Khononov. <a href="https://www.oreilly.com/library/view/learning-domain-driven-design/9781098100124/" target="_blank" rel="noopener"><em>Learning Domain-Driven Design</em></a>. O\u2019Reilly, 2021.', 'Bounded contexts and the domain model, explained step by step.']
        ]
      }
    },
    {
      title: 'From object design to application design',
      html: `<p>GoF patterns organize a handful of classes. <strong>Architectural patterns</strong> work at a larger scale: they decide how a whole application is split into parts, which part may depend on which, and how data and control flow between them. Frank Buschmann and colleagues described them as patterns that express a fundamental structural organization for software systems, providing a set of predefined subsystems and rules for their relationships.</p>
<p>The central question in almost all of them is <strong>dependency direction</strong>: business rules are the most valuable and most stable part of a system, so they should not depend on details that change often, such as the UI, the database or a web framework.</p>`
    },
    {
      title: 'A short history',
      timeline: [
        ['1978\u201379', 'Trygve Reenskaug formulates <strong>Model-View-Controller</strong> while visiting Xerox PARC, for Smalltalk-80.'],
        ['1988', 'Bertrand Meyer defines <strong>Command-Query Separation</strong>: a method should either change state or return data, not both. CQRS later applies the idea to whole models.'],
        ['1996', '<em>Pattern-Oriented Software Architecture, Vol. 1</em> (Buschmann et al.) catalogs Layers, Pipes and Filters, Broker, MVC and more.'],
        ['2002', 'Martin Fowler\u2019s <em>Patterns of Enterprise Application Architecture</em>: Repository, Unit of Work, Service Layer, Data Mapper.'],
        ['2003', 'Eric Evans\u2019 <em>Domain-Driven Design</em> puts the domain model at the center of the architecture.'],
        ['2005', 'John Gossman introduces <strong>MVVM</strong> for WPF; Alistair Cockburn describes <strong>Hexagonal Architecture</strong> (Ports and Adapters).'],
        ['2008', 'Jeffrey Palermo names the <strong>Onion Architecture</strong>.'],
        ['~2010', 'Greg Young popularizes <strong>CQRS</strong> and <strong>Event Sourcing</strong>.'],
        ['2012', 'Robert C. Martin\u2019s <strong>Clean Architecture</strong> unifies these ideas under the Dependency Rule.']
      ]
    },
    {
      title: 'How they are grouped here',
      html: `<p><strong>Presentation patterns</strong> (MVC, MVP, MVVM) separate what the user sees from the logic and data behind it, so each can change and be tested independently. <strong>Application structure patterns</strong> (Layered, Clean, Hexagonal, Vertical Slice, CQRS, Event Sourcing, Repository) decide how the rest of the system is organized and which way dependencies point.</p>
<p>Between Layered and Clean there is a short lesson, <a href="#/architectural/aggregates">Aggregates</a>. It explains how a group of objects guards its own business rules, an idea that the patterns after it build on.</p>`
    },
    {
      title: 'Further reading',
      reading: [
        ['Fowler. <em>Patterns of Enterprise Application Architecture</em>. Addison-Wesley, 2002.', 'Repository, Unit of Work and the layering vocabulary used here.'],
        ['Evans. <em>Domain-Driven Design</em>. Addison-Wesley, 2003.', 'Why the domain model deserves the center of the design.'],
        ['Martin. <em>Clean Architecture</em>. Prentice Hall, 2017.', 'The Dependency Rule in depth.'],
        ['Buschmann et al. <em>Pattern-Oriented Software Architecture, Vol. 1</em>. Wiley, 1996.', 'The first catalog of architectural patterns.'],
        ['Microsoft Learn. <em>.NET application architecture guides</em>.', 'Free guides with sample applications in ASP.NET Core.']
      ]
    }
  ],

  microservices: [
    {
      title: 'What this section covers',
      scope: {
        intro: 'Microservices are a whole field, and teams spend years learning to run them well. This section is a solid introduction to one part of it: the patterns that keep services working together when something fails.',
        learn: [
          'Why a growing system is split into services, what the split costs, and when it is better not to.',
          'What can go wrong between two services, and how timeouts, retries, circuit breakers and bulkheads limit the damage.',
          'How to send messages without losing them, or acting on them twice.',
          'How several services finish one business process without a shared transaction.',
          'How to replace an old system piece by piece.'
        ],
        later: [
          'How to find the right borders between services in a real business.',
          'Running them: containers, Kubernetes, delivery pipelines and monitoring in depth.',
          'Security between services, and testing across them.',
          'The theory of distributed data: replication, partitioning and consensus.'
        ],
        read: [
          ['S. Newman. <a href="https://www.oreilly.com/library/view/building-microservices-2nd/9781492034018/" target="_blank" rel="noopener"><em>Building Microservices</em></a>, 2nd ed. O\u2019Reilly, 2021.', 'The best next step: boundaries, deployment, testing, security and teams.'],
          ['M. Kleppmann, C. Riccomini. <a href="https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/" target="_blank" rel="noopener"><em>Designing Data-Intensive Applications</em></a>, 2nd ed. O\u2019Reilly, 2026.', 'How distributed data really works. Deeper, so read it second.']
        ]
      }
    },
    {
      title: 'From one program to many',
      html: `<p>Most systems start as a <strong>monolith</strong>: one program, one database, one release. That is a good start. Calls between its parts don\u2019t get lost, and one transaction covers every change.</p>
<p>Then the system grows. Every small change releases everything, one busy part needs copies of the whole, one bug can stop it all, and teams wait for each other. When more copies and clearer modules are no longer enough, the program is split into <strong>services</strong> that are released on their own and own their data.</p>
<p>The split solves those problems and creates new ones, because the parts now talk over a network. <strong>The patterns of this section are the answers to these new problems.</strong> The first lesson, <a href="#/microservices/monolith-to-services">From monolith to services</a>, tells the whole story with a small shop. Start there.</p>`,
      figure: () => DPS.figures['monolith-to-services'][1]
    },
    {
      title: 'Why distributed systems need their own patterns',
      html: `<p>Inside one process a method call either returns or throws, and a database transaction is all-or-nothing. Once a system is split into services that talk over a network, both guarantees disappear. Messages can be lost, duplicated or delayed; a service can be slow rather than down; and there is no single transaction across several databases. L. Peter Deutsch\u2019s <em>Fallacies of Distributed Computing</em> (1994) list the assumptions that fail: the network is reliable, latency is zero, bandwidth is infinite, and so on.</p>
<p>The patterns in this section are the accumulated answers: how to <strong>coordinate</strong> a business process across services, how to <strong>deliver messages reliably</strong> despite crashes, how to <strong>stay resilient</strong> when a dependency misbehaves, how to <strong>read data fast</strong> without wearing out the database, and how to <strong>deploy and migrate</strong> systems that must not stop.</p>`
    },
    {
      title: 'A short history',
      timeline: [
        ['1987', 'Hector Garcia-Molina and Kenneth Salem publish <em>Sagas</em>: a long transaction split into steps, each with a compensating action.'],
        ['1998', 'Engineers at Amazon write the internal <em>Distributed Computing Manifesto</em>: services should stand between the applications and their shared databases.'],
        ['2003', 'Gregor Hohpe and Bobby Woolf, <em>Enterprise Integration Patterns</em>: Idempotent Receiver, Dead Letter Channel, Message Router and 60+ messaging patterns.'],
        ['2004', 'Martin Fowler describes the <em>Strangler Application</em>, later renamed <strong>Strangler Fig</strong>: replacing a legacy system gradually.'],
        ['2007', 'Michael Nygard\u2019s <em>Release It!</em> introduces Circuit Breaker and Bulkhead to software stability.'],
        ['2014', 'James Lewis and Martin Fowler\u2019s article <em>Microservices</em> defines the architectural style.'],
        ['2015', 'Martin Fowler\u2019s <em>Monolith First</em>: start with one program, and split it when it has grown too big.'],
        ['2018', 'Chris Richardson\u2019s <em>Microservices Patterns</em> documents Saga orchestration and choreography, Transactional Outbox and more.'],
        ['Today', 'In .NET: MassTransit and NServiceBus (sagas, outbox, inbox), Polly and Microsoft.Extensions.Http.Resilience (retry, circuit breaker, timeout).']
      ]
    },
    {
      title: 'The order to learn them in',
      html: `<p>The section starts with the reason for all of it, continues with one request between two services, and ends with a whole business process across many. Each group uses only ideas from the groups before it.</p>
<ol>
<li><strong>Foundations</strong>: a first lesson, <a href="#/microservices/monolith-to-services">From monolith to services</a>, shows why systems are split and which question each pattern answers.</li>
<li><strong>Entry point</strong>: one front door for all the services behind it.</li>
<li><strong>Resilience</strong>: how to keep a failure in one service from spreading to the others. First stop waiting (Timeout), then try again (Retry), then stop trying (Circuit Breaker), then limit the damage (Bulkhead).</li>
<li><strong>Data access</strong>: how to answer frequent reads from a cache without serving old data for long.</li>
<li><strong>Reliable messaging</strong>: services now send messages instead of calling each other. A short lesson, <a href="#/microservices/messaging-basics">Messaging basics</a>, explains the few words you need. Then come the patterns: how to publish a message exactly when the data changes, process it once even if it arrives twice, and set aside the ones that keep failing.</li>
<li><strong>Coordination</strong>: how several services complete one business process without a distributed transaction. The sagas are the hardest patterns here, and they use the messaging patterns you have just learned.</li>
<li><strong>Deployment and migration</strong>: how to add features beside a service instead of inside it, and how to replace an old system while it is running.</li>
</ol>
<p>If you stop after Resilience, you can already make calls between services much safer.</p>`
    },
    {
      title: 'Further reading',
      reading: [
        ['Richardson. <em>Microservices Patterns</em>. Manning, 2018.', 'Sagas, outbox and API gateway, with the reasoning behind them.'],
        ['Nygard. <em>Release It!</em>, 2nd ed. Pragmatic Bookshelf, 2018.', 'Circuit breakers, bulkheads and timeouts, told through real outages.'],
        ['Hohpe, Woolf. <em>Enterprise Integration Patterns</em>. Addison-Wesley, 2003.', 'The vocabulary of messaging.'],
        ['Newman. <em>Building Microservices</em>, 2nd ed. O\u2019Reilly, 2021.', 'When to split a system, and when not to.'],
        ['Newman. <em>Monolith to Microservices</em>. O\u2019Reilly, 2019.', 'The Strangler Fig and other ways to split a running system, including its data.'],
        ['Microsoft Learn. <em>Cloud design patterns</em>.', 'Short, practical descriptions of the same patterns on Azure.']
      ]
    }
  ]
};

/* Scope classification from the GoF book (all others are object-scoped). */
DPS.classScope = new Set(['factory-method', 'adapter', 'interpreter', 'template-method']);

DPS.theory.solid = [
  {
    title: 'Why principles come before patterns',
    html: `<p>A <strong>principle</strong> is a goal or a heuristic: a statement about what good design looks like, with reasons. A <strong>pattern</strong> is a concrete, named arrangement of classes that achieves some of those goals in a recurring situation. Patterns are how principles turn into code. That is why this section comes before the pattern sections: once you understand <em>why</em> rigid, fragile code hurts, the shape of every GoF pattern stops looking arbitrary.</p>
<p>The five SOLID principles all address the same underlying problem: <strong>managing dependencies</strong> so that change stays cheap. Robert C. Martin described four symptoms of a rotting design:</p>
<ul>
<li><strong>Rigidity</strong>: a simple change forces a cascade of changes in dependent modules.</li>
<li><strong>Fragility</strong>: a change breaks things in places that have no conceptual relationship with the change.</li>
<li><strong>Immobility</strong>: useful parts cannot be reused elsewhere because they drag too many dependencies with them.</li>
<li><strong>Viscosity</strong>: doing the right thing is harder than doing a hack, so the hacks win.</li>
</ul>`
  },
  {
    title: 'The two forces: coupling and cohesion',
    html: `<p>Underneath SOLID are two older ideas from structured design (Larry Constantine and Edward Yourdon, <em>Structured Design</em>, 1979):</p>
<ul>
<li><strong>Cohesion</strong>: how strongly the elements inside a module belong together. High cohesion means a module has one clear purpose. <em>SRP and ISP are about cohesion.</em></li>
<li><strong>Coupling</strong>: how strongly a module depends on others. Low coupling means a change in one module rarely forces changes in others. <em>OCP, LSP and DIP are about coupling: depending on abstractions that stay stable, and making sure those abstractions are trustworthy.</em></li>
</ul>
<figure class="cc-fig"><svg class="cc-svg" viewBox="0 0 1140 230" role="img" aria-label="Low cohesion and high coupling versus high cohesion and low coupling"><text x="290" y="22" text-anchor="middle" class="cc-title">Low cohesion, high coupling</text><text x="850" y="22" text-anchor="middle" class="cc-title">High cohesion, low coupling</text><rect x="30" y="50" width="160" height="120" rx="14" class="cc-mod"/><text x="110" y="192" text-anchor="middle" class="cc-label">A</text><rect x="210" y="50" width="160" height="120" rx="14" class="cc-mod"/><text x="290" y="192" text-anchor="middle" class="cc-label">B</text><rect x="390" y="50" width="160" height="120" rx="14" class="cc-mod"/><text x="470" y="192" text-anchor="middle" class="cc-label">C</text><rect x="590" y="50" width="160" height="120" rx="14" class="cc-mod"/><text x="670" y="192" text-anchor="middle" class="cc-label">A</text><rect x="770" y="50" width="160" height="120" rx="14" class="cc-mod"/><text x="850" y="192" text-anchor="middle" class="cc-label">B</text><rect x="950" y="50" width="160" height="120" rx="14" class="cc-mod"/><text x="1030" y="192" text-anchor="middle" class="cc-label">C</text><line x1="150" y1="80" x2="330" y2="80" class="cc-bad"/><line x1="80" y1="140" x2="335" y2="135" class="cc-bad"/><line x1="65" y1="85" x2="425" y2="85" class="cc-bad"/><line x1="155" y1="135" x2="440" y2="140" class="cc-bad"/><line x1="330" y1="80" x2="150" y2="80" class="cc-bad"/><line x1="335" y1="135" x2="155" y2="135" class="cc-bad"/><line x1="335" y1="135" x2="510" y2="80" class="cc-bad"/><line x1="330" y1="80" x2="510" y2="80" class="cc-bad"/><line x1="515" y1="135" x2="65" y2="85" class="cc-bad"/><line x1="425" y1="85" x2="150" y2="80" class="cc-bad"/><line x1="425" y1="85" x2="260" y2="140" class="cc-bad"/><line x1="425" y1="85" x2="260" y2="140" class="cc-bad"/><line x1="65" y1="85" x2="155" y2="135" class="cc-in"/><line x1="625" y1="85" x2="710" y2="80" class="cc-in"/><line x1="625" y1="85" x2="640" y2="140" class="cc-in"/><line x1="625" y1="85" x2="715" y2="135" class="cc-in"/><line x1="710" y1="80" x2="640" y2="140" class="cc-in"/><line x1="710" y1="80" x2="715" y2="135" class="cc-in"/><line x1="640" y1="140" x2="715" y2="135" class="cc-in"/><line x1="805" y1="85" x2="890" y2="80" class="cc-in"/><line x1="805" y1="85" x2="820" y2="140" class="cc-in"/><line x1="805" y1="85" x2="895" y2="135" class="cc-in"/><line x1="890" y1="80" x2="820" y2="140" class="cc-in"/><line x1="890" y1="80" x2="895" y2="135" class="cc-in"/><line x1="820" y1="140" x2="895" y2="135" class="cc-in"/><line x1="985" y1="85" x2="1070" y2="80" class="cc-in"/><line x1="985" y1="85" x2="1000" y2="140" class="cc-in"/><line x1="985" y1="85" x2="1075" y2="135" class="cc-in"/><line x1="1070" y1="80" x2="1000" y2="140" class="cc-in"/><line x1="1070" y1="80" x2="1075" y2="135" class="cc-in"/><line x1="1000" y1="140" x2="1075" y2="135" class="cc-in"/><line x1="710" y1="80" x2="805" y2="85" class="cc-good"/><line x1="895" y1="135" x2="1000" y2="140" class="cc-good"/><circle cx="65" cy="85" r="9" class="cc-dot"/><circle cx="150" cy="80" r="9" class="cc-dot"/><circle cx="80" cy="140" r="9" class="cc-dot"/><circle cx="155" cy="135" r="9" class="cc-dot"/><circle cx="245" cy="85" r="9" class="cc-dot"/><circle cx="330" cy="80" r="9" class="cc-dot"/><circle cx="260" cy="140" r="9" class="cc-dot"/><circle cx="335" cy="135" r="9" class="cc-dot"/><circle cx="425" cy="85" r="9" class="cc-dot"/><circle cx="510" cy="80" r="9" class="cc-dot"/><circle cx="440" cy="140" r="9" class="cc-dot"/><circle cx="515" cy="135" r="9" class="cc-dot"/><circle cx="625" cy="85" r="9" class="cc-dot"/><circle cx="710" cy="80" r="9" class="cc-dot"/><circle cx="640" cy="140" r="9" class="cc-dot"/><circle cx="715" cy="135" r="9" class="cc-dot"/><circle cx="805" cy="85" r="9" class="cc-dot"/><circle cx="890" cy="80" r="9" class="cc-dot"/><circle cx="820" cy="140" r="9" class="cc-dot"/><circle cx="895" cy="135" r="9" class="cc-dot"/><circle cx="985" cy="85" r="9" class="cc-dot"/><circle cx="1070" cy="80" r="9" class="cc-dot"/><circle cx="1000" cy="140" r="9" class="cc-dot"/><circle cx="1075" cy="135" r="9" class="cc-dot"/><line x1="570" y1="40" x2="570" y2="210" class="cc-sep"/></svg><figcaption>Each dot is a class, each line a dependency. Left: every change in A ripples into B and C. Right: classes that change together live together, and modules talk through a few narrow connections.</figcaption></figure>
<p>David Parnas added the decisive insight in 1972: decompose a system by <strong>hiding design decisions that are likely to change</strong>. Every SOLID principle is a specific way of applying that idea to classes and interfaces.</p>`
  },
  {
    title: 'A short history',
    timeline: [
      ['1972', 'David Parnas, <em>On the Criteria To Be Used in Decomposing Systems into Modules</em>: information hiding.'],
      ['1979', 'Constantine and Yourdon, <em>Structured Design</em>: coupling and cohesion as the measures of modularity.'],
      ['1987', 'Barbara Liskov\u2019s OOPSLA keynote <em>Data Abstraction and Hierarchy</em> introduces the substitution idea (formalized with Jeannette Wing in 1994).'],
      ['1988', 'Bertrand Meyer, <em>Object-Oriented Software Construction</em>: the Open/Closed Principle and Design by Contract.'],
      ['1995\u201396', 'Robert C. Martin publishes a series of articles in <em>C++ Report</em> on OCP, LSP, DIP and ISP, and collects them on Usenet (comp.object).'],
      ['2000', 'Martin\u2019s paper <em>Design Principles and Design Patterns</em> presents the principles together.'],
      ['~2004', 'Michael Feathers notices the initials and suggests the acronym <strong>SOLID</strong>.'],
      ['2006', 'Robert C. Martin and Micah Martin, <em>Agile Principles, Patterns, and Practices in C#</em>: the principles with C# examples.'],
      ['2017', 'Martin, <em>Clean Architecture</em>: SRP redefined around actors; the principles applied at component and architecture level.']
    ]
  },
  {
    title: 'The five principles in one sentence each',
    html: `<dl class="smells">
<dt><a href="#/solid/srp">S \u2013 Single Responsibility</a></dt><dd>A module should be responsible to one actor: separate what changes for different reasons.</dd>
<dt><a href="#/solid/ocp">O \u2013 Open/Closed</a></dt><dd>Make the common kinds of change possible by adding code, not by editing working code.</dd>
<dt><a href="#/solid/lsp">L \u2013 Liskov Substitution</a></dt><dd>Every implementation must keep the promises of its abstraction, so callers can trust it.</dd>
<dt><a href="#/solid/isp">I \u2013 Interface Segregation</a></dt><dd>Give each client the smallest interface it needs.</dd>
<dt><a href="#/solid/dip">D \u2013 Dependency Inversion</a></dt><dd>Policies own the abstractions; details implement them. Dependencies point toward stability.</dd>
</dl>
<p>They reinforce each other. DIP needs abstractions; OCP is only safe if implementations respect LSP; ISP keeps abstractions small enough that LSP is achievable; SRP decides where the seams go in the first place.</p>
<p>After the five principles, a short lesson, <a href="#/solid/dependency-injection">Dependency injection and lifetimes</a>, shows how a .NET application puts such classes together. The patterns in the next sections use it.</p>`
  },
  {
    title: 'SOLID and the patterns in this school',
    matrix: true
  },
  {
    title: 'A critical view',
    html: `<ul>
<li><strong>Principles, not laws.</strong> Each principle has a cost: more types, more indirection. Apply them where change actually happens. A script that will be thrown away next week does not need DIP.</li>
<li><strong>Vagueness.</strong> "One reason to change" and "open for extension" leave room for interpretation, which is why Martin kept refining SRP. Dan North\u2019s talk <em>Why Every Element of SOLID is Wrong</em> (2016) and his later <strong>CUPID</strong> properties (composable, Unix philosophy, predictable, idiomatic, domain-based) argue for simpler, property-based guidance.</li>
<li><strong>Over-abstraction.</strong> Interfaces with a single implementation "for testability", factories for objects that never vary, and layers that only forward calls are a common misuse of OCP and DIP.</li>
<li><strong>Still the shared vocabulary.</strong> Despite the criticism, SOLID remains the common language for discussing object-oriented design in code reviews and interviews, and the reasoning behind it (cohesion, coupling, information hiding) is timeless.</li>
</ul>`
  },
  {
    title: 'Further reading',
    reading: [
      ['Martin. <em>Design Principles and Design Patterns</em>. 2000.', 'The paper that brought the principles together.'],
      ['Martin & Martin. <em>Agile Principles, Patterns, and Practices in C#</em>. Prentice Hall, 2006.', 'SOLID with C# examples.'],
      ['Martin. <em>Clean Architecture</em>. Prentice Hall, 2017.', 'The refined SRP and the principles at architecture scale.'],
      ['Meyer. <em>Object-Oriented Software Construction</em>, 2nd ed. Prentice Hall, 1997.', 'OCP and Design by Contract at the source.'],
      ['Liskov & Wing. <em>A Behavioral Notion of Subtyping</em>. ACM TOPLAS, 1994.', 'The formal LSP.'],
      ['van Deursen & Seemann. <em>Dependency Injection Principles, Practices, and Patterns</em>. Manning, 2019.', 'DIP and DI in .NET, in depth.']
    ]
  }
];

/* How each pattern relates to each principle.
   level: 'strong' (the pattern is a direct application), 'partial', 'tension' (the pattern can break it), '' (not relevant) */
DPS.solidMatrix = [
  ['strategy', {
    srp: ['strong', 'Each algorithm lives in its own class.'],
    ocp: ['strong', 'New algorithms are new classes; the context is closed.'],
    lsp: ['partial', 'Requires every strategy to honor the same contract.'],
    isp: ['partial', 'Works best with a small, focused strategy interface.'],
    dip: ['strong', 'The context depends on the strategy abstraction.']
  }],
  ['observer', {
    srp: ['partial', 'The subject stops being responsible for what listeners do.'],
    ocp: ['strong', 'New observers subscribe without changing the subject.'],
    lsp: ['partial', 'Every observer must behave well inside Update.'],
    isp: ['strong', 'The observer interface is a one-method role interface.'],
    dip: ['strong', 'The subject depends on the observer abstraction.']
  }],
  ['factory-method', {
    srp: ['partial', 'Separates choosing the product from using it.'],
    ocp: ['strong', 'New products come with new creators; the workflow is closed.'],
    lsp: ['partial', 'Products must be substitutable through the product interface.'],
    isp: ['', ''],
    dip: ['strong', 'The creator depends on the product abstraction, not on concrete classes.']
  }],
  ['decorator', {
    srp: ['strong', 'One concern per decorator.'],
    ocp: ['strong', 'New behavior by wrapping, not editing.'],
    lsp: ['strong', 'The whole pattern relies on decorators being substitutable for the component.'],
    isp: ['tension', 'Large interfaces make decorators painful: every member must be forwarded.'],
    dip: ['partial', 'Clients depend on the component interface.']
  }],
  ['singleton', {
    srp: ['tension', 'The class manages its own lifetime as well as its real job.'],
    ocp: ['tension', 'Callers are hard-wired to the concrete class through Instance.'],
    lsp: ['', ''],
    isp: ['', ''],
    dip: ['tension', 'Global access hides dependencies; prefer a DI singleton lifetime.']
  }],
  ['abstract-factory', {
    srp: ['partial', 'Choosing and configuring a family moves out of the business code.'],
    ocp: ['partial', 'New families are closed for modification; new product kinds are not.'],
    lsp: ['partial', 'Every family must honor the same product contracts.'],
    isp: ['tension', 'A factory that keeps growing forces clients to depend on creators they never use.'],
    dip: ['strong', 'Clients depend only on the factory and product interfaces.']
  }],
  ['builder', {
    srp: ['strong', 'The director owns the process; each builder owns one representation.'],
    ocp: ['strong', 'New representations are new builders.'],
    lsp: ['partial', 'Every builder must accept every step the director may call.'],
    isp: ['tension', 'Steps that make no sense for some builders widen the interface.'],
    dip: ['strong', 'The director works against the builder abstraction.']
  }],
  ['prototype', {
    srp: ['partial', 'Each class owns the knowledge of how to copy itself.'],
    ocp: ['strong', 'New prototypes plug in without changing the code that clones them.'],
    lsp: ['tension', 'Every subclass must override Clone correctly, or copies lose data.'],
    isp: ['', ''],
    dip: ['strong', 'Clients copy through IPrototype<T> instead of concrete constructors.']
  }],
  ['adapter', {
    srp: ['strong', 'Each adapter has one reason to change: its adaptee\u2019s API.'],
    ocp: ['strong', 'New providers are new adapters; clients stay closed.'],
    lsp: ['partial', 'Every adapter must honor the target contract, whatever the adaptee does.'],
    isp: ['partial', 'Shape the target interface from the client\u2019s needs, not the vendor\u2019s.'],
    dip: ['strong', 'Clients depend on an interface they own, not on foreign code.']
  }],
  ['bridge', {
    srp: ['strong', 'Policy (abstraction) and platform (implementor) change for different reasons.'],
    ocp: ['strong', 'Both hierarchies are extended independently.'],
    lsp: ['partial', 'Every implementor must be substitutable under every abstraction.'],
    isp: ['tension', 'The implementor interface can grow to serve every abstraction.'],
    dip: ['strong', 'The abstraction depends on the implementor interface.']
  }],
  ['composite', {
    srp: ['partial', 'Traversal lives in the composite; leaves do their own work.'],
    ocp: ['strong', 'New node types plug into existing trees.'],
    lsp: ['strong', 'Leaves and composites are substitutable through one interface.'],
    isp: ['tension', 'Child-management methods on the common interface burden leaves.'],
    dip: ['partial', 'Clients depend on the component abstraction.']
  }],
  ['facade', {
    srp: ['partial', 'One use case is orchestrated in one place, but facades can grow.'],
    ocp: ['', ''],
    lsp: ['', ''],
    isp: ['strong', 'Clients get a small, task-shaped interface.'],
    dip: ['partial', 'Clients depend on one coarse service instead of many details.']
  }],
  ['flyweight', {
    srp: ['partial', 'Shared appearance and per-object position are separated.'],
    ocp: ['', ''],
    lsp: ['', ''],
    isp: ['', ''],
    dip: ['', '']
  }],
  ['proxy', {
    srp: ['strong', 'Access control or caching moves out of the real subject.'],
    ocp: ['strong', 'Controls are added without changing the subject or its clients.'],
    lsp: ['strong', 'The proxy must be indistinguishable from the real subject.'],
    isp: ['', ''],
    dip: ['strong', 'Clients depend on the subject interface; DI decides what they get.']
  }],
  ['command', {
    srp: ['strong', 'Each command owns one operation and its undo; the invoker owns history.'],
    ocp: ['strong', 'New operations are new commands; invokers never change.'],
    lsp: ['partial', 'Every command must keep the Execute/Undo contract.'],
    isp: ['partial', 'Keep the command interface small (Execute, Undo).'],
    dip: ['strong', 'Invokers depend on the command abstraction, not on receivers.']
  }],
  ['chain-of-responsibility', {
    srp: ['strong', 'One rule per handler.'],
    ocp: ['strong', 'Handlers are inserted or reordered without changing others.'],
    lsp: ['partial', 'Every handler must either handle or forward.'],
    isp: ['', ''],
    dip: ['strong', 'Senders depend on the handler abstraction, not on concrete handlers.']
  }],
  ['state', {
    srp: ['strong', 'Each state class holds the rules of one state.'],
    ocp: ['strong', 'New states are new classes instead of new switch cases.'],
    lsp: ['partial', 'All states share one contract; reject-by-default makes it explicit.'],
    isp: ['tension', 'Every state must answer every event, even irrelevant ones.'],
    dip: ['partial', 'The context depends on the state abstraction.']
  }],
  ['template-method', {
    srp: ['partial', 'The base owns the process; subclasses own their steps.'],
    ocp: ['strong', 'New variants extend designated steps; the skeleton is closed.'],
    lsp: ['tension', 'Subclasses can break step contracts that the template relies on.'],
    isp: ['', ''],
    dip: ['tension', 'Inheritance couples subclasses to base-class details.']
  }],
  ['iterator', {
    srp: ['strong', 'Traversal lives in the iterator, not in the collection or the client.'],
    ocp: ['strong', 'New traversals don\u2019t change clients.'],
    lsp: ['', ''],
    isp: ['strong', 'IEnumerable<T> is a minimal read-only interface.'],
    dip: ['strong', 'Clients depend on IEnumerable<T>, not on the data structure.']
  }],
  ['mediator', {
    srp: ['partial', 'Coordination moves to one class, which can grow into a god object.'],
    ocp: ['partial', 'New widgets plug into the mediator, but the mediator itself changes.'],
    lsp: ['', ''],
    isp: ['', ''],
    dip: ['strong', 'Colleagues depend on a mediator interface, not on each other.']
  }],
  ['memento', {
    srp: ['strong', 'The caretaker manages history; the originator manages its own state.'],
    ocp: ['', ''],
    lsp: ['', ''],
    isp: ['', ''],
    dip: ['partial', 'Undo works with opaque snapshots, never with the originator\u2019s internals.']
  }],
  ['visitor', {
    srp: ['strong', 'Each operation lives in one visitor; elements keep only their data.'],
    ocp: ['tension', 'Open for new operations, closed only if element types are stable.'],
    lsp: ['', ''],
    isp: ['tension', 'Every visitor must implement Visit for every element type.'],
    dip: ['partial', 'Elements depend on the visitor interface, not on concrete operations.']
  }],
  ['interpreter', {
    srp: ['strong', 'One class per grammar rule.'],
    ocp: ['strong', 'New rules are data; new operators are new classes.'],
    lsp: ['partial', 'Every expression must be usable wherever an IRule is expected.'],
    isp: ['', ''],
    dip: ['strong', 'Services depend on IRule, not on hard-coded conditions.']
  }]
];

/* "Spot the violation" scenarios: [text, principleId, explanation] */
Object.assign(DPS.challenges.solid, { // the title and the lead are in js/catalog.js
  options: ['srp', 'ocp', 'lsp', 'isp', 'dip'],
  items: [
    ['A ReportManager class formats PDFs, sends emails and writes to the database. Accounting and IT both request changes to it every month.', 'srp', 'Two actors (accounting, IT) and several reasons to change in one class.'],
    ['Every new payment provider means editing the same switch statement in PaymentProcessor, which is already in production.', 'ocp', 'The class is not closed: each extension requires modifying tested code.'],
    ['ReadOnlyRepository<T> inherits Repository<T> and throws InvalidOperationException from Save().', 'lsp', 'Code written against Repository<T> breaks when it receives the subtype.'],
    ['A test fake for IUserService must implement 23 methods, but the class under test calls only GetById.', 'isp', 'The client depends on a far wider interface than it uses.'],
    ['The domain project references Microsoft.EntityFrameworkCore.SqlServer and creates DbContext instances inside its services.', 'dip', 'High-level policy depends directly on a low-level detail.'],
    ['PricingService calls DateTime.Now directly, so its tests fail around midnight.', 'dip', 'A hidden dependency on a global detail (the clock); inject TimeProvider instead.'],
    ['Penguin : Bird overrides Fly() with an empty method so that it does nothing.', 'lsp', 'Callers of Bird.Fly() expect flight; the subtype silently breaks the contract.'],
    ['IVehicle declares Drive(), Fly() and Sail(). Car implements Fly() and Sail() by throwing NotImplementedException.', 'isp', 'A fat interface forces implementers to fake members (which also breaks LSP).'],
    ['Two teams keep getting merge conflicts in Invoice.cs: one changes tax rules, the other changes the PDF layout.', 'srp', 'Two actors change the same class for different reasons.'],
    ['Adding an export format requires edits in ReportExporter, ContentTypeResolver and FileNameBuilder.', 'ocp', 'Shotgun surgery: the set of formats is not behind an abstraction.']
  ]
});

/* ---------- UML section overview ---------- */
DPS.umlTree = function () {
  const { T } = DPS.fig, { line, poly } = DPS.uk;
  const leaf = (id, x, y, name, w) => `<g data-k="${id}"><rect class="fs c-neutral" x="${x}" y="${y}" width="${w || 190}" height="26" rx="5"/>` + T(x + 10, y + 18, name, { a: 'start' }) + '</g>';
  const head = (k, x, y, w, name, c) => `<g data-k="${k}"><rect class="fs ${c}" x="${x}" y="${y}" width="${w}" height="34" rx="6"/>` + T(x + w / 2, y + 22, name, { cls: 'fbold' }) + '</g>';
  const st = [['uml-class', 'Class'], ['uml-object', 'Object'], ['uml-package', 'Package'], ['uml-component', 'Component'], ['uml-composite', 'Composite structure'], ['uml-deployment', 'Deployment'], ['uml-profile', 'Profile']];
  const be = [['uml-usecase', 'Use case'], ['uml-activity', 'Activity'], ['uml-state', 'State machine']];
  const ia = [['uml-sequence', 'Sequence'], ['uml-communication', 'Communication'], ['uml-timing', 'Timing'], ['uml-interaction-overview', 'Interaction overview']];
  let s = head('root', 290, 8, 200, 'UML 2.5 diagram', 'c-neutral');
  s += head('structure', 40, 76, 220, 'Structure diagrams (7)', 'c-blue') + head('behavior', 420, 76, 220, 'Behavior diagrams (7)', 'c-violet');
  s += poly([[150, 76], [150, 60], [360, 60], [360, 44]], { end: 'tri' }) + poly([[530, 76], [530, 60], [420, 60], [420, 44]], { end: 'tri' });
  s += `<line class="fu" x1="56" y1="110" x2="56" y2="${130 + 6 * 34 + 13}"/>`;
  st.forEach(([id, n], i) => { const y = 130 + i * 34; s += line(56, y + 13, 76, y + 13, { end: 'none' }) + leaf(id, 76, y, n + ' diagram', 220); });
  s += `<line class="fu" x1="436" y1="110" x2="436" y2="${130 + 3 * 34 + 17}"/>`;
  be.forEach(([id, n], i) => { const y = 130 + i * 34; s += line(436, y + 13, 456, y + 13, { end: 'none' }) + leaf(id, 456, y, n + ' diagram'); });
  const iy = 130 + 3 * 34;
  s += line(436, iy + 17, 456, iy + 17, { end: 'none' }) + head('interaction', 456, iy, 220, 'Interaction diagrams (4)', 'c-amber');
  s += `<line class="fu" x1="472" y1="${iy + 34}" x2="472" y2="${iy + 50 + 3 * 34 + 13}"/>`;
  ia.forEach(([id, n], i) => { const y = iy + 50 + i * 34; s += line(472, y + 13, 492, y + 13, { end: 'none' }) + leaf(id, 492, y, n + ' diagram', 210); });
  const parts = {
    root: ['UML 2.5 diagram', 'UML 2.5.1 defines 14 kinds of diagram. They are views of one model: the same class can appear in a class diagram, a sequence diagram and a state machine.'],
    structure: ['Structure diagrams', 'What the system <em>is</em>: its parts and how they relate. They don\u2019t show time.'],
    behavior: ['Behavior diagrams', 'What the system <em>does</em>: goals, flows, states and the messages between objects.'],
    interaction: ['Interaction diagrams', 'A subgroup of behavior diagrams that show objects exchanging messages.']
  };
  st.concat(be, ia).forEach(([id]) => {
    const c = DPS.findCatalogEntry(id);
    if (c) parts[id] = [c.name, `${c.intent} <a href="#/uml/${id}">Open the ${c.name} page \u2192</a>`];
  });
  return { title: 'The UML diagram family', w: 720, h: iy + 50 + 4 * 34 + 10, svg: s, parts,
    caption: 'The 14 diagrams of UML 2.5, as the specification groups them. Click any box to read what it shows.' };
};

DPS.theory.uml = [
  {
    title: 'What is UML?',
    html: `<p>The <strong>Unified Modeling Language</strong> (UML) is a standard visual language for describing software: its structure, its behavior and how it is deployed. It is maintained by the Object Management Group (OMG) and also published as an ISO standard (ISO/IEC 19505).</p>
<p>UML is a <em>language</em>, not a method. It tells you how to draw a class, a message or a state so that every reader understands it the same way; it does not tell you which diagrams to draw or in what order. That is why you can use it on a whiteboard for five minutes or in a tool for a whole system.</p>
<p>Every other section of this school uses it. The arrows in the pattern pages are UML class diagrams, the labs show object diagrams and messages, and the architecture figures use package and component ideas. If those boxes and arrows are new to you, this section is the place to start.</p>`
  },
  {
    title: 'A short history',
    timeline: [
      ['Late 1980s\u20131994', 'The "method wars": dozens of object-oriented notations compete. The most popular are Grady Booch\u2019s <em>Booch method</em>, James Rumbaugh\u2019s <em>OMT</em> (Object Modeling Technique, 1991) and Ivar Jacobson\u2019s <em>OOSE/Objectory</em> with use cases (1992).'],
      ['1994\u20131995', 'Rumbaugh joins Booch at Rational Software, then Jacobson joins them. The "three amigos" merge their notations into the Unified Method, renamed the Unified Modeling Language.'],
      ['1997', 'The OMG adopts UML 1.1 as a standard, with input from IBM, Microsoft, Oracle, HP and others.'],
      ['1999\u20132003', 'UML 1.3 to 1.5 refine the language. Martin Fowler\u2019s <em>UML Distilled</em> popularizes a light, sketch-first way of using it.'],
      ['2005', 'UML 2.0: a major revision. Sequence diagrams get combined fragments (alt, loop, par); composite structure, timing and interaction overview diagrams are added. UML 1.4.2 becomes ISO/IEC 19501.'],
      ['2009', 'UML 2.2 adds the profile diagram, bringing the count to 14.'],
      ['2012', 'UML 2.4.1 becomes the international standard ISO/IEC 19505.'],
      ['2017', 'UML 2.5.1, the current version, simplifies the specification without changing the diagrams.'],
      ['Today', 'Text-based tools (PlantUML, Mermaid) put diagrams next to code in Git; the C4 model and SysML build on UML ideas.']
    ]
  },
  {
    title: 'The 14 diagrams',
    html: `<p>UML splits its diagrams into two families. <strong>Structure diagrams</strong> show what exists: classes, objects, packages, components, nodes. <strong>Behavior diagrams</strong> show what happens: goals, workflows, states and, in the <strong>interaction</strong> subgroup, the messages objects exchange.</p>`,
    figure: () => DPS.umlTree()
  },
  {
    title: 'Sketch, blueprint or program?',
    html: `<p>Martin Fowler describes three ways teams use UML. Know which one you are in, because each needs a different level of detail.</p>
<ul>
<li><strong>Sketch.</strong> Quick, partial diagrams to think and talk: on a whiteboard, in a pull request, in a design review. Only what matters for the question; correctness of every arrowhead is less important than shared understanding. This is how most developers use UML today, and how this school uses it.</li>
<li><strong>Blueprint.</strong> Complete, detailed diagrams that someone else implements, or that document a finished system. Useful for contracts, regulated industries and large teams, expensive to keep in sync.</li>
<li><strong>Programming language.</strong> Diagrams precise enough to generate code (Model-Driven Architecture, executable UML). Popular in embedded and safety-critical systems, rare in web development.</li>
</ul>
<p>In practice, two diagrams cover most needs: the <a href="#/uml/uml-class">class diagram</a> for structure and the <a href="#/uml/uml-sequence">sequence diagram</a> for behavior. Learn those two well, and learn to <em>read</em> the others so you recognize them when you meet them.</p>`
  },
  {
    title: 'Which diagram answers which question?',
    html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Your question</th><th>Draw</th></tr></thead><tbody>
<tr><td>What types are there and how are they related?</td><td><a href="#/uml/uml-class">Class</a></td></tr>
<tr><td>What does memory look like at this moment?</td><td><a href="#/uml/uml-object">Object</a></td></tr>
<tr><td>Which project or namespace may use which?</td><td><a href="#/uml/uml-package">Package</a></td></tr>
<tr><td>Which modules or services exist and what contracts join them?</td><td><a href="#/uml/uml-component">Component</a></td></tr>
<tr><td>How is this module wired inside?</td><td><a href="#/uml/uml-composite">Composite structure</a></td></tr>
<tr><td>Where does it run, and what talks over the network?</td><td><a href="#/uml/uml-deployment">Deployment</a></td></tr>
<tr><td>What labels does our team put on elements?</td><td><a href="#/uml/uml-profile">Profile</a></td></tr>
<tr><td>Who uses the system, for what?</td><td><a href="#/uml/uml-usecase">Use case</a></td></tr>
<tr><td>What are the steps of this process, and who does each?</td><td><a href="#/uml/uml-activity">Activity</a></td></tr>
<tr><td>Which changes of status are allowed?</td><td><a href="#/uml/uml-state">State machine</a></td></tr>
<tr><td>Who calls whom, in what order, in this scenario?</td><td><a href="#/uml/uml-sequence">Sequence</a></td></tr>
<tr><td>Who talks to whom (structure of a scenario)?</td><td><a href="#/uml/uml-communication">Communication</a></td></tr>
<tr><td>How long does each state last? When do timeouts fire?</td><td><a href="#/uml/uml-timing">Timing</a></td></tr>
<tr><td>How do several scenarios fit together?</td><td><a href="#/uml/uml-interaction-overview">Interaction overview</a></td></tr>
</tbody></table></div>`
  },
  {
    title: 'Good habits',
    html: `<ul>
<li><strong>One diagram, one question.</strong> Give each diagram a title that says what it answers, and leave out what doesn\u2019t help answer it.</li>
<li><strong>Keep diagrams next to the code.</strong> Text formats (Mermaid, PlantUML) in the repository get reviewed and updated with the code.</li>
<li><strong>Prefer the standard notation.</strong> A hollow triangle means inheritance to every reader; a custom arrow means a legend nobody reads.</li>
<li><strong>Diagrams are not the design.</strong> They are a way to talk about it. Throw sketches away when they have done their job.</li>
</ul>`
  },
  {
    title: 'Further reading',
    reading: [
      ['M. Fowler, <em>UML Distilled</em>, 3rd ed. (2003).', 'The best short introduction; the source of the sketch / blueprint / programming language distinction.'],
      ['G. Booch, J. Rumbaugh, I. Jacobson, <em>The Unified Modeling Language User Guide</em>, 2nd ed. (2005).', 'By the three authors of UML.'],
      ['OMG, <em>Unified Modeling Language Specification 2.5.1</em> (2017).', 'The official reference, freely available from omg.org.'],
      ['S. Brown, <em>The C4 model for visualizing software architecture</em>.', 'A lighter, widely used approach that complements UML for architecture diagrams.']
    ]
  }
];

/* ---------- AI Patterns ---------- */
DPS.theory.ai = [
  {
    title: 'What this section covers',
    scope: {
      intro: 'Artificial intelligence is a very large field. This section is a solid introduction to one part of it: how language models work, and the patterns for building software on top of them.',
      learn: [
        'What happens inside a language model, from your question to the last word of the answer.',
        'How to call a model from C#, give it your own documents (RAG) and let it use tools (agents).',
        'How to measure, trace, pay for and protect such a system in production.'
      ],
      later: [
        'Training or fine-tuning a model yourself. You learn what it means and when to choose it, not how to do it.',
        'Classic machine learning, such as predicting a price from a table of data.',
        'Images, speech and video beyond a short overview.',
        'The full mathematics of deep learning. An optional last part explains the main ideas with small numbers, without proofs.',
        'The laws about AI.'
      ],
      read: [
        ['C. Huyen. <a href="https://www.oreilly.com/library/view/ai-engineering/9781098166298/" target="_blank" rel="noopener"><em>AI Engineering</em></a>. O\u2019Reilly, 2025.', 'The best next step: the same subjects as Levels 1 to 4, in more depth.'],
        ['S. Raschka. <a href="https://www.manning.com/books/build-a-large-language-model-from-scratch" target="_blank" rel="noopener"><em>Build a Large Language Model (From Scratch)</em></a>. Manning, 2024.', 'Build and train a small model yourself, in Python.'],
        ['S. J. D. Prince. <a href="https://udlbook.github.io/udlbook/" target="_blank" rel="noopener"><em>Understanding Deep Learning</em></a>. MIT Press, 2023.', 'The mathematics, with many pictures. Free to download from the author\u2019s site.']
      ]
    }
  },
  {
    title: 'Start here',
    html: `<p>Artificial intelligence has its own architectures and patterns, just like object-oriented code and distributed systems. They fall into three families, and this section teaches all three, in order:</p>
<ol class="elements">
<li><strong>The model itself.</strong> How a large language model (LLM) is built and trained: tokens, embeddings, the Transformer, attention. You will not build one, but you must understand it to use it well.</li>
<li><strong>Retrieval patterns (RAG and relatives).</strong> A model only knows what it saw in training. Retrieval patterns look facts up first and hand them to the model with the question.</li>
<li><strong>Agent patterns.</strong> A model that can call tools, look at the results and decide what to do next. The patterns decide how much freedom it gets, and where a person must say yes.</li>
</ol>
<p>Everything here is <strong>widely recognized</strong>: ideas from published research and from the documentation of the major model providers and frameworks, not one-off tricks. Where a field is still moving, the lesson says so.</p>
<p>No background in AI or math is assumed. If you can write a C# method, you can follow this section.</p>`
  },
  {
    title: 'Level 0 in circles: start from the center',
    html: `<p>Level 0 is built like an onion. At the center is a small core with no AI in it at all: how things are described with numbers, how lists of numbers behave like arrows, and how to measure that two arrows are alike. Every circle around it uses only the ideas inside it, so nothing appears out of nowhere.</p>
<p>The core is taught with a <strong>3D space you can turn with your finger</strong>. Once vectors, distance and angles feel natural there, embeddings, attention and sampling are the same ideas with more numbers. Each lesson shows a small \u201Cyou are here\u201D marker with its circle.</p>`,
    figure: () => DPS.ai.figs.circles
  },
  {
    title: 'How the words fit together',
    html: `<p>People use \u201CAI\u201D, \u201Cmachine learning\u201D and \u201CLLM\u201D as if they meant the same thing. They are circles inside circles. Tap a circle to read what it means.</p>`,
    figure: () => DPS.ai.figs.nested
  },
  {
    title: 'The roadmap: five levels',
    html: `<p>Each level builds on the one before it, so the order matters more here than in the other sections.</p>
<ol class="elements">
<li><strong>Level 0 \u00B7 How an LLM works</strong>, in four circles. Circle 0: numbers, vectors, similarity and probabilities in an interactive 3D space. Circle 1: tokens and embeddings. Circle 2: prediction, attention and sampling. Circle 3: training, the context window, hallucinations and the variations you will hear about. No code yet, just a clear picture.</li>
<li><strong>Level 1 \u00B7 The LLM as a component</strong>, four steps around Level 0 plus a checkpoint. Calling a model from C# with Microsoft.Extensions.AI, prompt patterns, structured output and function calling. Its \u201CWithout the pattern\u201D example is a prompt that breaks as soon as the input changes.</li>
<li><strong>Level 2 \u00B7 Knowledge and context: RAG</strong>, in four rings: basic RAG, better retrieval, choosing and running, safe answers. Naive RAG, chunking, vector and hybrid search, reranking, GraphRAG, RAG versus fine-tuning, semantic caching, model routing and guardrails.</li>
<li><strong>Level 3 \u00B7 Agents</strong>, in four rings: the agent loop, memory and planning, workflows and teams, safe autonomy. Tool use and the agent loop, ReAct, agent memory, planning and reflection, the five workflows (chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer), multi-agent systems, human in the loop and agentic RAG, with C# on Microsoft Agent Framework.</li>
<li><strong>Level 4 \u00B7 In production (LLMOps)</strong>, in four rings: measure, see, afford, defend. Evaluation with test sets and model judges, tracing with OpenTelemetry, cost and latency, and security against prompt injection, ending with the production loop and the whole journey.</li>
</ol>
<p><a href="#/labs/lab-assistant"><strong>Lab 4, Lumen</strong></a>, a support assistant in .NET, ties it together: it starts as a single prompt and becomes a RAG system, then an agent, then a system you can measure. Its tests run against a fake model, so you don\u2019t need an API key.</p>`
  },
  {
    title: 'How every lesson teaches',
    html: `<p>Each lesson is a short list of ideas, and every idea is taught in the same three steps:</p>
<ol class="elements">
<li><strong>Picture it.</strong> An everyday comparison: a phone keyboard, a library, a map. If the comparison makes sense, the idea will too.</li>
<li><strong>See it.</strong> A figure you can tap or a small simulation you can play with. Change something and watch what happens.</li>
<li><strong>Name it.</strong> Only now the real term, in one or two sentences. Every new term is also in the <a href="#/glossary">glossary</a>.</li>
</ol>
<p>Math appears only in boxes called <strong>Under the hood</strong>, closed by default, and in the optional part of the same name at the end of the section. Open them if you are curious; skip them if not. No level depends on them.</p>
<p>Each lesson ends with <strong>What to keep</strong>, a few sentences to remember, and a short quiz. Score 80% or more before you move on.</p>`
  },
  {
    title: 'Under the hood: the math, if you want it',
    html: `<p>Some readers finish a lesson and want to know <em>why</em> it works. For them, six optional pages at the end of the section continue where the lessons stop. You don\u2019t need them for the levels, the Lab or the mixed test, and they don\u2019t count in your progress.</p>
<p>They follow the order of the section. Each idea starts from a question that one lesson left open, and that lesson links to it.</p>
<ol class="elements">
<li><strong><a href="#/ai/ai-math-vectors">Vectors and matrices</a></strong>, from Similarity, Embeddings, Training. What are the \u201Cknobs\u201D, and what do they do to a word?</li>
<li><strong><a href="#/ai/ai-math-probability">Probability and softmax</a></strong>, from Probabilities, Sampling, What is a language model. What do temperature and long answers do to the chances?</li>
<li><strong><a href="#/ai/ai-math-attention">The math of attention</a></strong>, from Attention, Context window. Where does each part of the formula come from?</li>
<li><strong><a href="#/ai/ai-math-learning">Loss and gradient descent</a></strong>, from Training. How does a model know which way is better?</li>
<li><strong><a href="#/ai/ai-math-backprop">Backpropagation</a></strong>, from Training, Attention. How does one error reach every weight?</li>
<li><strong><a href="#/ai/ai-math-search">Search and statistics</a></strong>, from Hybrid search, Vector search, Evaluation. Why is search fast, and when is a test score more than luck?</li>
</ol>
<p>Read them after Level 0, after the whole section, or never. School math is enough: every formula comes with a picture and an example you can check by hand.</p>`
  },
  {
    title: 'A short history',
    timeline: [
      ['1950', 'Alan Turing asks \u201CCan machines think?\u201D and proposes the imitation game, later called the Turing test.'],
      ['1956', 'The Dartmouth workshop gives the field its name: <em>artificial intelligence</em>.'],
      ['1958', 'Frank Rosenblatt\u2019s perceptron: the first artificial neuron that learns from examples.'],
      ['1986', 'Rumelhart, Hinton and Williams popularize <em>backpropagation</em>, the way neural networks with many layers learn.'],
      ['2012', 'AlexNet wins the ImageNet image-recognition contest by a wide margin. <em>Deep learning</em> takes off, powered by graphics cards.'],
      ['2013', 'word2vec (Mikolov and colleagues, Google) turns words into vectors: <code>king \u2212 man + woman \u2248 queen</code>.'],
      ['2017', '<em>Attention Is All You Need</em> (Vaswani and colleagues, Google) introduces the <strong>Transformer</strong>, the design behind every modern LLM.'],
      ['2018', 'OpenAI\u2019s GPT and Google\u2019s BERT show that a Transformer pre-trained on lots of text can be adapted to many tasks.'],
      ['2020', 'GPT-3 (175 billion parameters) learns new tasks from a few examples in the prompt. The same year, Lewis and colleagues publish <strong>retrieval-augmented generation (RAG)</strong>.'],
      ['2022', 'InstructGPT shows how human feedback (RLHF) turns a text predictor into an assistant; ChatGPT launches in November. Chain-of-thought prompting and the <strong>ReAct</strong> agent pattern are published.'],
      ['2023', 'Models start to see images as well as text (GPT-4, Gemini). Open-weight models (Llama, Mistral) and mixture-of-experts (Mixtral) spread.'],
      ['2024', '<em>Reasoning models</em> that think before they answer (OpenAI o1). Anthropic\u2019s <em>Building effective agents</em> names the five workflow patterns; the Model Context Protocol standardizes how models reach tools.'],
      ['2025\u2013today', 'Agents move into everyday work, from coding assistants to support desks. Evaluation, tracing and security become an engineering discipline of their own (LLMOps).']
    ]
  },
  {
    title: 'Further reading',
    reading: [
      ['J. Alammar, <em>The Illustrated Transformer</em> (2018).', 'The classic picture-by-picture explanation of attention.'],
      ['3Blue1Brown, <em>Neural networks</em> video series (chapters on transformers and attention, 2024).', 'Beautiful animations; the best place to start after Level 0.'],
      ['A. Karpathy, <em>Deep Dive into LLMs like ChatGPT</em> (video, 2025).', 'Three hours on how a chat model is built, from data to RLHF, for a general audience.'],
      ['C. Huyen, <em>AI Engineering</em> (O\u2019Reilly, 2025).', 'Building applications on top of models: evaluation, RAG, agents, production.'],
      ['A. Vaswani et al., <em>Attention Is All You Need</em> (2017).', 'The original Transformer paper, short and readable once you finish this level.'],
      ['Anthropic, <em>Building effective agents</em> (2024).', 'The workflow and agent patterns of Level 3.'],
      ['Microsoft Learn, <em>Microsoft.Extensions.AI</em>.', 'The .NET abstractions used from Level 1 on.'],
      ['S. Yao et al., <em>ReAct: Synergizing Reasoning and Acting in Language Models</em> (2022).', 'The paper behind the ReAct lesson.'],
      ['Microsoft Learn, <em>Microsoft Agent Framework</em>.', 'Agents, sessions, workflows and approvals in .NET, used in Level 3.']
    ]
  }
];

DPS.theory.quantum = [
  {
    title: 'What this section covers',
    scope: {
      intro: 'Quantum computing is a science of its own, between physics, mathematics and computer science. This section is a solid introduction to one part of it: the ideas a software engineer needs, and the patterns that quantum programs are built from.',
      learn: [
        'What qubits, gates, entanglement and interference are, with pictures you can turn.',
        'How the known patterns fit together into algorithms such as Grover and Shor.',
        'How quantum and classical computers share the work, and what noise and hardware allow today.'
      ],
      later: [
        'The physics, and how the machines are built.',
        'The full mathematics, with proofs. An optional last part explains the main ideas (complex numbers, matrices, collapse, Bell\u2019s test, Grover, Shor) with small numbers.',
        'Error-correcting codes in depth. You meet the idea and its cost.',
        'Quantum annealing, quantum networks and cryptography as fields of their own. The optional part shows teleportation, one protocol for quantum keys, and what quantum computers mean for today\u2019s encryption.'
      ],
      read: [
        ['J. Watrous. <a href="https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information" target="_blank" rel="noopener"><em>Basics of Quantum Information</em></a>. IBM Quantum Learning.', 'The best next step: a free course with videos. It uses vectors and matrices from the start.'],
        ['M. Nielsen, I. Chuang. <a href="https://www.cambridge.org/9781107002173" target="_blank" rel="noopener"><em>Quantum Computation and Quantum Information</em></a>, 10th anniversary ed. Cambridge, 2010.', 'The standard textbook, for when you want the whole theory.']
      ]
    }
  },
  {
    title: 'Start here',
    html: `<p>Quantum computers are a new kind of machine, and quantum software has its own patterns, just like object-oriented code and distributed systems. This section is for engineers and students who have <strong>never studied quantum physics</strong>. If you can write a C# method and remember what a percentage is, you can follow it.</p>
<p>It is built in five levels. <strong>Level 0</strong> gives you the intuition: what a qubit is, what measuring does, how gates turn qubits, why entanglement and interference matter, and what noise does to all of it. <strong>Levels 1 to 4</strong> teach the patterns: the named, reusable solutions that quantum software engineers use to build algorithms, load data, combine quantum and classical computers, and run programs on real hardware.</p>`
  },
  {
    title: 'Level 0 in circles: start from the center',
    html: `<p>Level 0 is built like an onion. At the center is <strong>one qubit</strong>: an arrow you can drag, measure and turn. Every circle around it uses only the ideas inside it, so nothing appears out of nowhere. The second circle adds more qubits and entanglement, the third shows circuits and the one trick behind every algorithm, interference, and the outer circle faces reality: noise, error correction and what quantum computers are really good for.</p>
<p>The only background you need is two ideas from the core of the AI section, vectors as arrows and chances as percentages, and both are explained again where they are used. Each lesson shows a small \u201Cyou are here\u201D marker with its circle.</p>`,
    figure: () => DPS.q.figs.circles
  },
  {
    title: 'Are there really patterns for quantum software?',
    html: `<p>Yes. In 2019 Frank Leymann (University of Stuttgart) published <em>Towards a Pattern Language for Quantum Algorithms</em>, ten patterns written in the classic format (problem, context, solution, known uses) for developers new to the field: Initialization, Uniform Superposition, Creating Entanglement, Function Table, Oracle, Uncompute, Phase Shift, Amplitude Amplification, Speedup via Verifying and Quantum-Classic Split.</p>
<p>The catalog grew into the <strong>Quantum Computing Patterns Atlas</strong> (part of the PlanQK platform), today about sixty patterns in groups: data encoding, hybrid quantum-classical algorithms (VQE, QAOA, Warm Start, Quantum Kernel Estimator), error handling (readout and gate error mitigation), execution (Orchestrated Execution, Circuit Cutting) and software engineering (Quantum Module, Hybrid Module). A 2026 study searched open-source quantum projects for these patterns and refined the catalog to 61.</p>
<p>An honest note: the catalog is younger and less settled than the Gang of Four, and it comes mostly from one research community. Several entries are closer to algorithmic building blocks than to design patterns in the GoF sense. Where that matters, the lessons say so.</p>`
  },
  {
    title: 'The roadmap: five levels and a lab',
    html: `<ol class="elements">
<li><strong>Level 0 \u00B7 How a qubit thinks</strong>, in four circles: one qubit; many qubits; circuits and interference; limits and reality. No math beyond squaring a number.</li>
<li><strong>Level 1 \u00B7 Algorithm patterns</strong>, in four rings: preparing states (Initialization, Uniform superposition, Creating entanglement); asking the question (Oracle, Function table, Uncompute); steering amplitudes (Phase shift, Amplitude amplification); reading the answer (Quantum Fourier transform, Speedup via verifying). Nine of Leymann\u2019s ten patterns plus the QFT, assembled into Deutsch, Deutsch\u2013Jozsa, Grover and Shor. Each lesson opens with a pattern card: intent, a circuit with the pattern highlighted, where it works in a quantum program, problem, solution, consequences and known uses.</li>
<li><strong>Level 2 \u00B7 Data encoding</strong>, in four rings: numbers as bit strings (Basis encoding, QuAM encoding); numbers as angles (Angle and dense angle encoding); numbers as amplitudes (Amplitude encoding); getting data in (QRAM encoding and the data-loading problem, checkpoint). The patterns come from Weigold, Barzen, Leymann and Salm (2020, 2021). The central lesson: compact storage in qubits is not the same as cheap loading, so every speedup claim must count the cost of getting data in and out.</li>
<li><strong>Level 3 \u00B7 Hybrid patterns</strong>, in four rings: splitting the work (Quantum-classic split); circuits that learn (Variational quantum algorithm, VQE); optimizing (QAOA and the alternating operator ansatz, Warm start); learning from data (Quantum kernel estimator, checkpoint). Based on Weigold, Barzen, Leymann and Vietz (2021). You compute the real ground-state energy of hydrogen from measurement counts, tune QAOA on a MaxCut landscape and see a quantum kernel separate data that a simple one can\u2019t.</li>
<li><strong>Level 4 \u00B7 Engineering and operations</strong>, in four rings: counting the cost (Resource estimation); living with noise (Readout and gate error mitigation); fitting the machine (Quantum hardware selection, Circuit cutting); shipping it (the execution patterns with Orchestrated execution, Quantum and hybrid modules, checkpoint). Based on the error-handling, circuit-cutting, execution, software-development and operations patterns of the Stuttgart group (2022 to 2025). You estimate physical qubits, mitigate a Bell state, cut a circuit and see where a VQE\u2019s time goes.</li>
</ol>
<p><a href="#/labs/lab-qsim"><strong>Lab 5, Qubit lab</strong></a>, has you build a small quantum simulator in C# with tests, sprint by sprint: one qubit, many qubits, circuits as data, Grover as a module, and noise with a hybrid loop.</p>`,
    figure: () => DPS.q.figs.levels
  },
  {
    title: 'Which language? Q# and C#',
    html: `<p>The quantum code in this section is written in <strong>Q#</strong>, Microsoft\u2019s quantum programming language, part of the open-source <em>Quantum Development Kit</em> (QDK). Its syntax will feel familiar to C# developers. It runs in VS Code or from Python (the <code>qdk</code> package), on a local simulator with no account, or on real hardware through Azure Quantum. The QDK also reads OpenQASM and works with Qiskit and Cirq, so the patterns carry over to other platforms.</p>
<p>The current QDK no longer runs Q# from C# host programs, so the <strong>C#</strong> in these lessons does something else: it shows, in a few lines of <code>System.Numerics.Complex</code>, what a simulator does with the numbers. Those snippets grow into Lab 5. Every Q# snippet was run on the QDK simulator, and every C# snippet was compiled and run on .NET 8.</p>`
  },
  {
    title: 'How every lesson teaches',
    html: `<p>Lessons follow the same three steps as in AI Patterns:</p>
<ol class="elements">
<li><strong>Picture it.</strong> An everyday comparison: a clock hand, a scratch card, noise-cancelling headphones.</li>
<li><strong>See it.</strong> Something you can drag, tap or step through: a qubit circle, a 3D Bloch sphere, a circuit builder, a two-path interferometer. Each one has a short guide: what you see, how to play, what to understand.</li>
<li><strong>Name it.</strong> Only now the real term. Every new term is also in the <a href="#/glossary">glossary</a>.</li>
</ol>
<p>Formulas appear only in the optional <strong>Under the hood</strong> boxes, and in the optional part of the same name at the end of the section. Each lesson ends with <strong>What to keep</strong> and a quiz; 80% marks it complete.</p>`
  },
  {
    title: 'Under the hood: the math, if you want it',
    html: `<p>The lessons use pictures, and pictures leave questions open. What is an amplitude of 0.71i? What happens when a qubit collapses? Why does a rhythm give away the factors of a number? For readers who want to know, nine optional pages continue where the lessons stop. You don\u2019t need them for the levels, the Lab or the mixed test, and they don\u2019t count in your progress.</p>
<p>They follow the order of the section, and one example runs through them: the arrow at 30\u00B0 of the very first lesson. Each idea starts from a question that one lesson left open, and that lesson links to it.</p>
<ol class="elements">
<li><strong><a href="#/quantum/q-math-space">The space a qubit lives in</a></strong>, from Bits and qubits, The Bloch sphere, Many qubits. What exactly is the arrow?</li>
<li><strong><a href="#/quantum/q-math-measure">Measurement and collapse</a></strong>, from Measurement, VQE. What does a look do, and what do physicists still discuss?</li>
<li><strong><a href="#/quantum/q-math-gates">Gates as matrices</a></strong>, from Gates, The Bloch sphere. How do four numbers describe every turn?</li>
<li><strong><a href="#/quantum/q-math-bell">Entanglement and Bell\u2019s test</a></strong>, from Many qubits, Entanglement. How do we know that nothing was decided in advance?</li>
<li><strong><a href="#/quantum/q-math-teleport">Teleportation</a></strong>, from Creating entanglement, Measurement. What can a link that carries no message be good for?</li>
<li><strong><a href="#/quantum/q-math-grover">The geometry of Grover</a></strong>, from Amplitude amplification. Why a square root, and why stop in time?</li>
<li><strong><a href="#/quantum/q-math-shor">Fourier, periods and Shor</a></strong>, from Quantum Fourier transform, Speedup via verifying. How does a rhythm find factors?</li>
<li><strong><a href="#/quantum/q-math-security">Security, today and tomorrow</a></strong>, from Speedup via verifying, Amplitude amplification, Measurement. Which locks break, and what replaces them?</li>
<li><strong><a href="#/quantum/q-math-noise">Noise and energy</a></strong>, from Interference, Circuit cutting, VQE, Error mitigation. What does noise do to a state and to a result?</li>
</ol>
<p>Read them after Level 1, after the whole section, or never. The first five build on each other; the others need only those. School math is enough: every formula comes with a picture or an example you can check by hand.</p>`
  },
  {
    title: 'A short history',
    timeline: [
      ['1981', 'Richard Feynman argues that nature is quantum, so simulating it needs a quantum computer.'],
      ['1985', 'David Deutsch describes a universal quantum computer.'],
      ['1992', 'The Deutsch\u2013Jozsa algorithm: the first problem a quantum computer provably solves with fewer queries.'],
      ['1994', 'Peter Shor\u2019s factoring algorithm shows that quantum computers could break RSA. The field takes off.'],
      ['1995', 'Shor and Steane show that quantum errors can be corrected.'],
      ['1996', 'Lov Grover\u2019s search algorithm: a square-root speedup for unstructured search.'],
      ['1998', 'The first algorithms run on two- and three-qubit machines (nuclear magnetic resonance).'],
      ['2014', 'Variational algorithms (VQE, QAOA) are designed for small, noisy machines.'],
      ['2016', 'IBM puts a five-qubit machine on the cloud for anyone to use.'],
      ['2017', 'Microsoft releases Q# and the Quantum Development Kit.'],
      ['2018', 'John Preskill names the NISQ era: noisy, intermediate-scale quantum computers.'],
      ['2019', 'Leymann\u2019s pattern language for quantum algorithms. Google reports a task its 53-qubit chip finishes faster than classical simulation; the claim is debated.'],
      ['2024', 'Google\u2019s Willow chip shows error correction getting better as the code grows. NIST publishes the first post-quantum cryptography standards. Microsoft\u2019s new QDK reaches version 1.0.'],
      ['2025\u2013today', 'The first logical qubits, new resource estimates for Shor (under a million noisy qubits for RSA-2048) and a fast-growing catalog of quantum software patterns.']
    ]
  },
  {
    title: 'Further reading',
    reading: [
      ['A. Matuschak and M. Nielsen, <em>Quantum Country</em> (online essay, 2019).', 'A free, gentle introduction with built-in review.'],
      ['3Blue1Brown, <em>But what is quantum computing? (Grover\u2019s algorithm)</em> (video, 2025).', 'Superb animations of state vectors and interference.'],
      ['Microsoft, <em>Quantum Katas</em> (quantum.microsoft.com).', 'Free interactive Q# exercises in the browser.'],
      ['F. Leymann, <em>Towards a Pattern Language for Quantum Algorithms</em> (2019).', 'The first ten patterns, the basis of Level 1.'],
      ['M. Weigold et al., <em>Patterns for Hybrid Quantum Algorithms</em> (2021).', 'VQA, VQE, QAOA, quantum kernels and warm start: Level 3.'],
      ['D. Georg et al., <em>Execution Patterns for Quantum Applications</em> (2023); F. B\u00FChler et al., <em>Patterns for Quantum Software Development</em> (2023); M. Bechtold et al., <em>Patterns for Quantum Circuit Cutting</em> (2023).', 'The engineering patterns of Level 4.'],
      ['Quantum Computing Patterns Atlas (PlanQK).', 'The living online catalog of quantum software patterns.'],
      ['F. Leymann and J. Barzen, <em>The bitter truth about gate-based quantum algorithms in the NISQ era</em> (2020).', 'A clear, honest look at what today\u2019s machines can do.'],
      ['M. Nielsen and I. Chuang, <em>Quantum Computation and Quantum Information</em> (Cambridge, 2000, 10th anniversary edition 2010).', 'The standard textbook, once Level 0 feels comfortable.'],
      ['Microsoft Learn, <em>Azure Quantum and the Quantum Development Kit</em>.', 'Installing the QDK and writing Q#.']
    ]
  }
];
