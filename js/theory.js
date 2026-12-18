/* Theory and history shown on each section's Overview page.
   Block types: { title, html } | { title, timeline: [[year, html]] } | { title, classification: true } | { title, reading: [[ref, note]] } */
window.DPS = window.DPS || {};

DPS.theory = {
  gof: [
    {
      title: 'What is a design pattern?',
      html: `<p>A <strong>design pattern</strong> is a named, reusable description of a solution to a problem that keeps coming back in software design. It is not a piece of code you copy and paste, and it is not a library. It is closer to a <em>recipe with a rationale</em>: it tells you which objects to create, how they relate and talk to each other, and, just as important, what you gain and what you pay by doing it that way.</p>
<p>The idea comes from architecture. Christopher Alexander wrote: <q>Each pattern describes a problem which occurs over and over again in our environment, and then describes the core of the solution to that problem, in such a way that you can use this solution a million times over, without ever doing it the same way twice.</q> The last part matters: a pattern is an <em>abstract</em> solution. Every implementation looks a little different, but the structure underneath is the same.</p>
<p>Patterns are <strong>discovered, not invented</strong>. The authors of the classic catalogue did not design 23 new techniques; they noticed solutions that experienced developers were already using in many successful systems, gave them names, and documented them. That shared vocabulary is perhaps their biggest value: saying "wrap it in a decorator" communicates a whole design in four words.</p>`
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
<p><strong>Class patterns</strong> work through <em>inheritance</em>. The relationship between classes is fixed at compile time. <strong>Object patterns</strong> work through <em>composition</em>: one object holds a reference to another, and the relationship can change at runtime. Only four patterns are class-scoped; most of the catalogue prefers objects, which reflects the book\u2019s second principle below.</p>`
    },
    {
      title: 'The catalogue at a glance',
      classification: true
    },
    {
      title: 'Two principles behind the whole book',
      html: `<ol class="elements">
<li><strong>"Program to an interface, not an implementation."</strong> Declare variables and parameters by abstract types (interfaces or abstract classes). Clients then depend only on <em>what</em> an object can do, not on <em>which</em> class does it. In C#: <code>IShippingStrategy strategy</code> rather than <code>StandardShipping strategy</code>.</li>
<li><strong>"Favor object composition over class inheritance."</strong> Inheritance is "white-box" reuse: subclasses see the internals of their parent and are bound to it at compile time. Composition is "black-box" reuse: objects interact through interfaces and can be swapped at runtime. Most patterns in the catalogue are ways of achieving flexibility through composition.</li>
</ol>
<p>Many patterns also apply a third idea that the book shows again and again: <strong>encapsulate what varies</strong>. Find the part of the design that is likely to change, and hide it behind a stable interface. Later these ideas were summarised by Robert C. Martin as the SOLID principles (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion).</p>`
    },
    {
      title: 'Patterns today: a critical view',
      html: `<ul>
<li><strong>Patterns are a response to language limits.</strong> In C# a one-method Strategy is often just a <code>Func&lt;T, TResult&gt;</code>, Iterator is <code>yield return</code>, and Observer is <code>event</code>. Knowing the pattern still helps you recognise the design behind the language feature.</li>
<li><strong>Overuse is a real risk.</strong> Adding a pattern "just in case" adds indirection and classes without benefit. Apply a pattern when the problem it solves is actually present, which is why every pattern here lists when <em>not</em> to use it.</li>
<li><strong>Singleton is controversial.</strong> It is global state in disguise, it hides dependencies and makes testing harder. In modern .NET the DI container\u2019s <code>AddSingleton</code> lifetime usually replaces the hand-written pattern.</li>
<li><strong>The vocabulary is timeless.</strong> Frameworks change; the problems of creating, composing and coordinating objects do not. That is why the 1994 names are still used daily in code reviews and documentation.</li>
</ul>`
    },
    {
      title: 'Further reading',
      reading: [
        ['Gamma, Helm, Johnson, Vlissides. <em>Design Patterns: Elements of Reusable Object-Oriented Software</em>. Addison-Wesley, 1994.', 'The original catalogue.'],
        ['Alexander, Ishikawa, Silverstein. <em>A Pattern Language</em>. Oxford University Press, 1977.', 'Where the idea of patterns comes from.'],
        ['Freeman, Robson. <em>Head First Design Patterns</em>, 2nd ed. O\u2019Reilly, 2020.', 'A gentle, visual introduction.'],
        ['Norvig. <em>Design Patterns in Dynamic Languages</em>. Talk, 1996.', 'Why some patterns disappear with better language features.'],
        ['Martin. <em>Agile Software Development: Principles, Patterns, and Practices</em>. Prentice Hall, 2002.', 'SOLID principles and patterns together.']
      ]
    }
  ],

  architectural: [
    {
      title: 'From object design to application design',
      html: `<p>GoF patterns organise a handful of classes. <strong>Architectural patterns</strong> work at a larger scale: they decide how a whole application is split into parts, which part may depend on which, and how data and control flow between them. Frank Buschmann and colleagues described them as patterns that express a fundamental structural organisation for software systems, providing a set of predefined subsystems and rules for their relationships.</p>
<p>The central question in almost all of them is <strong>dependency direction</strong>: business rules are the most valuable and most stable part of a system, so they should not depend on details that change often, such as the UI, the database or a web framework.</p>`
    },
    {
      title: 'A short history',
      timeline: [
        ['1978\u201379', 'Trygve Reenskaug formulates <strong>Model-View-Controller</strong> while visiting Xerox PARC, for Smalltalk-80.'],
        ['1988', 'Bertrand Meyer defines <strong>Command-Query Separation</strong>: a method should either change state or return data, not both. CQRS later applies the idea to whole models.'],
        ['1996', '<em>Pattern-Oriented Software Architecture, Vol. 1</em> (Buschmann et al.) catalogues Layers, Pipes and Filters, Broker, MVC and more.'],
        ['2002', 'Martin Fowler\u2019s <em>Patterns of Enterprise Application Architecture</em>: Repository, Unit of Work, Service Layer, Data Mapper.'],
        ['2003', 'Eric Evans\u2019 <em>Domain-Driven Design</em> puts the domain model at the centre of the architecture.'],
        ['2005', 'John Gossman introduces <strong>MVVM</strong> for WPF; Alistair Cockburn describes <strong>Hexagonal Architecture</strong> (Ports and Adapters).'],
        ['2008', 'Jeffrey Palermo names the <strong>Onion Architecture</strong>.'],
        ['~2010', 'Greg Young popularises <strong>CQRS</strong> and <strong>Event Sourcing</strong>.'],
        ['2012', 'Robert C. Martin\u2019s <strong>Clean Architecture</strong> unifies these ideas under the Dependency Rule.']
      ]
    },
    {
      title: 'How they are grouped here',
      html: `<p><strong>Presentation patterns</strong> (MVC, MVP, MVVM) separate what the user sees from the logic and data behind it, so each can change and be tested independently. <strong>Application structure patterns</strong> (Layered, Clean, Hexagonal, Vertical Slice, CQRS, Event Sourcing) decide how the rest of the system is organised and which way dependencies point.</p>`
    }
  ],

  microservices: [
    {
      title: 'Why distributed systems need their own patterns',
      html: `<p>Inside one process a method call either returns or throws, and a database transaction is all-or-nothing. Once a system is split into services that talk over a network, both guarantees disappear. Messages can be lost, duplicated or delayed; a service can be slow rather than down; and there is no single transaction across several databases. L. Peter Deutsch\u2019s <em>Fallacies of Distributed Computing</em> (1994) list the assumptions that fail: the network is reliable, latency is zero, bandwidth is infinite, and so on.</p>
<p>The patterns in this section are the accumulated answers: how to <strong>coordinate</strong> a business process across services, how to <strong>deliver messages reliably</strong> despite crashes, and how to <strong>stay resilient</strong> when a dependency misbehaves.</p>`
    },
    {
      title: 'A short history',
      timeline: [
        ['1987', 'Hector Garcia-Molina and Kenneth Salem publish <em>Sagas</em>: a long transaction split into steps, each with a compensating action.'],
        ['2003', 'Gregor Hohpe and Bobby Woolf, <em>Enterprise Integration Patterns</em>: Idempotent Receiver, Dead Letter Channel, Message Router and 60+ messaging patterns.'],
        ['2007', 'Michael Nygard\u2019s <em>Release It!</em> introduces Circuit Breaker and Bulkhead to software stability.'],
        ['2014', 'James Lewis and Martin Fowler\u2019s article <em>Microservices</em> defines the architectural style.'],
        ['2018', 'Chris Richardson\u2019s <em>Microservices Patterns</em> documents Saga orchestration and choreography, Transactional Outbox and more.'],
        ['Today', 'In .NET: MassTransit and NServiceBus (sagas, outbox, inbox), Polly and Microsoft.Extensions.Http.Resilience (retry, circuit breaker, timeout).']
      ]
    },
    {
      title: 'How they are grouped here',
      html: `<p><strong>Coordination</strong>: how several services complete one business process without a distributed transaction. <strong>Reliable messaging</strong>: how to make sure a message is published exactly when the data changes and processed once, even if it arrives twice. <strong>Resilience</strong>: how to keep a failure in one service from spreading to the others.</p>`
    }
  ]
};

/* Scope classification from the GoF book (all others are object-scoped). */
DPS.classScope = new Set(['factory-method', 'adapter', 'interpreter', 'template-method']);
