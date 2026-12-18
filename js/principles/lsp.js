DPS.registerPattern({
  id: 'lsp',
  kind: 'principle',
  name: 'Liskov Substitution Principle',
  short: 'LSP',
  section: 'solid',
  category: 'Principle',
  tagline: 'A subtype must keep every promise its base type makes.',
  learn: {
    intro: {
      text: `<p>Inheritance and interfaces let code written against a base type work with any subtype. That only works if every subtype <strong>behaves</strong> the way the base type promised. The Liskov Substitution Principle makes this precise: if code is correct for objects of type <code>T</code>, it must stay correct when it receives an object of a subtype <code>S</code>, without knowing it.</p>
<p>LSP is a principle about <strong>behavior, not syntax</strong>. The compiler checks that <code>Square</code> has the same methods as <code>Rectangle</code>; it cannot check that setting the width leaves the height alone. That promise lives in the contract: the documentation, the tests and the expectations of every caller. Breaking it turns polymorphism into a trap, and callers start writing <code>if (x is Square)</code>, which in turn breaks OCP.</p>`,
      idea: '"Is-a" is not about real-world categories. A square is a rectangle in geometry, but a mutable Square is not a substitutable mutable Rectangle in code.',
      how: ['Write down the contract of the base type: preconditions, postconditions and invariants.', 'A subtype may accept more (weaker preconditions) and promise more (stronger postconditions), never the reverse.', 'A subtype must not throw new kinds of exceptions for operations the base type supports.', 'If a subtype cannot honor the contract, it is not a subtype: use composition or a different abstraction.'],
      principles: ['Design by Contract', 'Behavioral subtyping', 'Polymorphism']
    },
    history: `<p><strong>Barbara Liskov</strong> introduced the idea in her 1987 OOPSLA keynote <em>Data Abstraction and Hierarchy</em>. With <strong>Jeannette Wing</strong> she formalised it in 1994 (<em>A Behavioral Notion of Subtyping</em>): a subtype must preserve the invariants of the supertype, must not strengthen preconditions or weaken postconditions, and must respect the <em>history constraint</em> (it may not allow state changes the supertype forbids). Bertrand Meyer\u2019s <strong>Design by Contract</strong> (Eiffel, 1986) gave the same rules a practical form. Liskov received the Turing Award in 2008, partly for this work on data abstraction.</p>
<p>The signature rules have a direct counterpart in C#: <strong>covariant</strong> return types (<code>out T</code>, and covariant overrides since C# 9) and <strong>contravariant</strong> parameters (<code>in T</code>) are exactly the variance that keeps substitution type-safe.</p>`,
    smells: [
      ['Type checks on subtypes', '<code>if (shape is Square)</code> or <code>switch (animal)</code> in code that should only know the base type.'],
      ['NotSupportedException / NotImplementedException', 'A subtype that throws for an operation its base type advertises. The interface lies about what the object can do.'],
      ['Empty overrides', 'An override that does nothing to "switch off" inherited behavior (<code>Fly() { }</code> on a Penguin).'],
      ['Tests that only pass for the base type', 'A contract test suite run against every implementation is the most practical LSP check.']
    ],
    misconceptions: [
      '<strong>"If it compiles, it is substitutable."</strong> The compiler checks signatures. LSP is about behavior and must be checked with contracts and tests.',
      '<strong>"Real-world is-a means code is-a."</strong> Inheritance should model shared <em>behavior and promises</em>, not taxonomy.',
      '<strong>"LSP only applies to class inheritance."</strong> It applies to every interface implementation too. Every <code>IRepository</code> or <code>IStream</code> implementation must keep the same promises.'
    ],
    dotnet: [
      'A famous BCL compromise: arrays implement <code>IList&lt;T&gt;</code>, and <code>ReadOnlyCollection&lt;T&gt;</code> implements <code>ICollection&lt;T&gt;</code>, yet <code>Add</code> throws <code>NotSupportedException</code>. Prefer <code>IReadOnlyList&lt;T&gt;</code> / <code>IReadOnlyCollection&lt;T&gt;</code> in your own APIs.',
      '<code>Stream</code> uses capability flags (<code>CanSeek</code>, <code>CanWrite</code>) to avoid lying: callers must check before calling. It works, but it is a weaker contract than separate interfaces.',
      'Immutable <code>record</code> types sidestep many LSP problems: with no setters there is no Rectangle/Square conflict.',
      'Write <em>contract tests</em>: an abstract xUnit test class with tests for the interface, inherited once per implementation.'
    ],
    relatedPatterns: [
      ['strategy', 'Only works if every strategy honors the same contract; a strategy that throws for some inputs breaks the context.'],
      ['decorator', 'A decorator <em>is</em> a substitution: it must behave like the component it wraps.'],
      ['template-method', 'Subclasses fill in steps; they must not break the invariants of the template.'],
      ['proxy', 'Must be indistinguishable from the real subject for the client.']
    ]
  },
  without: {
    title: 'Violation vs fix',
    intro: `<p>Two classic violations. The first is the textbook <strong>Rectangle/Square</strong> problem. The second is real .NET: an array passed as <code>ICollection&lt;T&gt;</code>. Run each scenario to see the caller break.</p>`,
    naive: {
      label: 'Subtypes that break promises',
      code: `
public class Rectangle // @rect
{
    public virtual int Width { get; set; } // @rect
    public virtual int Height { get; set; } // @rect
    public int Area => Width * Height;
}

public class Square : Rectangle // @square
{
    // "A square is a rectangle"... so keep the sides equal
    public override int Width { set { base.Width = value; base.Height = value; } } // @square-set
    public override int Height { set { base.Width = value; base.Height = value; } } // @square-set
}

// Written and tested against Rectangle
static void Resize(Rectangle r) // @resize
{
    r.Width = 5; // @resize
    r.Height = 4; // @resize
    Debug.Assert(r.Area == 20); // contract: setting Height leaves Width alone // @assert
}

// Promises it can add items...
static void AddDefaults(ICollection<string> tags) => tags.Add("new"); // @add
AddDefaults(new[] { "a", "b" }); // an array IS an ICollection<string> // @array`
    },
    pattern: {
      label: 'Contracts that every subtype can keep',
      code: `
// Immutable shapes: no setter promise to break
public abstract record Shape { public abstract int Area { get; } } // @shape
public sealed record Rectangle(int Width, int Height) : Shape // @rect
{
    public override int Area => Width * Height; // @rect
    public Rectangle Resize(int w, int h) => this with { Width = w, Height = h }; // @resize
}
public sealed record Square(int Side) : Shape // @square
{
    public override int Area => Side * Side; // @square
}

// Ask only for what you need, and only for what every implementation supports
static IReadOnlyCollection<string> WithDefaults(IEnumerable<string> tags) // @add
    => [.. tags, "new"]; // @add
WithDefaults(new[] { "a", "b" }); // works for arrays, lists, sets... // @array`
    },
    scenarios: [
      {
        label: 'Pass a Square to Resize()',
        text: '<code>Resize</code> was written and tested with <code>Rectangle</code>. Someone passes a <code>Square</code>, which the type system happily allows.',
        naive: { lines: ['resize', 'square-set', 'assert'], verdict: 'err', result: 'Setting <code>Height = 4</code> also sets <code>Width = 4</code>. Area is <b>16, not 20</b>. The subtype <em>weakened the postcondition</em> of the Height setter ("width is unchanged").', metrics: { 'assertion': 'fails' } },
        pattern: { lines: ['rect', 'square'], verdict: 'ok', result: '<code>Square</code> is not a <code>Rectangle</code> here; both are <code>Shape</code>s, and <code>Shape</code> promises only an <code>Area</code>, which both honor. The bad call does not compile.', metrics: { 'assertion': 'n/a (compile error)' } }
      },
      {
        label: 'Call Add() on an array received as ICollection<T>',
        text: 'The method signature promises it can add items. The caller passes a <code>string[]</code>, which implements <code>ICollection&lt;string&gt;</code>.',
        naive: { lines: ['add', 'array'], verdict: 'err', result: '<code>NotSupportedException: Collection was of a fixed size.</code> Arrays implement the interface but cannot keep its <code>Add</code> promise. This is a known LSP compromise in the BCL.', metrics: { 'runtime exception': 1 } },
        pattern: { lines: ['add', 'array'], verdict: 'ok', result: 'Accept the weakest abstraction you need (<code>IEnumerable&lt;T&gt;</code>) and return a new collection. Every implementation can honor that contract.', metrics: { 'runtime exception': 0 } }
      },
      {
        label: 'A caller "fixes" it with a type check',
        text: 'The team patches the bug inside <code>Resize</code>: <code>if (r is Square) { ... }</code>.',
        naive: { lines: ['resize'], verdict: 'err', result: 'Now <code>Resize</code> must know every subtype. The next subclass needs another <code>if</code>. An LSP violation has turned into an <strong>OCP violation</strong>; this is how the principles reinforce each other.', metrics: { 'type checks': 1 } },
        pattern: { lines: ['shape'], verdict: 'ok', result: 'No type checks are needed because every <code>Shape</code> keeps the <code>Shape</code> contract.', metrics: { 'type checks': 0 } }
      }
    ],
    smellsTitle: 'The contract rules (Liskov & Wing)',
    smells: [
      ['Preconditions cannot be strengthened', 'A subtype may not demand more from callers (e.g. "width must be even").'],
      ['Postconditions cannot be weakened', 'A subtype may not promise less (e.g. "setting Height may also change Width").'],
      ['Invariants must be preserved', 'What is always true for the base type stays true for the subtype.'],
      ['No new exceptions', 'A subtype must not throw exception types the base contract does not allow.'],
      ['History constraint', 'A subtype may not allow state changes the base type forbids (e.g. making an immutable type mutable).']
    ],
    takeaway: '<p>Inheritance is a promise. Before writing <code>class B : A</code>, ask: <em>can every caller of A use B without knowing?</em> If not, prefer composition or a smaller common abstraction.</p>'
  },
  quiz: [
    { q: 'Why does Square : Rectangle (with mutable sides) violate LSP?', options: ['Squares are not rectangles in geometry', 'Setting Height also changes Width, breaking a promise callers rely on', 'It uses virtual properties', 'It has no constructor'], answer: 1, explain: 'The subtype weakens the postcondition of the setter, so code written for Rectangle breaks.' },
    { q: 'Which rule is part of behavioral subtyping?', options: ['Subtypes may strengthen preconditions', 'Subtypes may weaken postconditions', 'Subtypes must preserve the invariants of the base type', 'Subtypes may throw any exception'], answer: 2, explain: 'Preconditions can only be weakened, postconditions only strengthened, invariants preserved.' },
    { q: 'Which .NET example is a known LSP compromise?', options: ['List<T>.Add', 'Arrays implementing IList<T> / ICollection<T> whose Add throws NotSupportedException', 'string.Concat', 'Task.Run'], answer: 1, explain: 'Arrays advertise Add through the interface but cannot honor it.' },
    { q: 'A method starts with "if (x is SpecialSubtype)". Which principles are likely violated?', options: ['Only ISP', 'LSP (the subtype is not substitutable) and OCP (every new subtype needs another check)', 'None', 'SRP only'], answer: 1, explain: 'Type checks are the classic symptom where LSP violations spread into OCP violations.' },
    { q: 'Who formalised behavioral subtyping in 1994?', options: ['Liskov and Wing', 'Gamma and Helm', 'Martin and Feathers', 'Meyer and Parnas'], answer: 0, explain: 'Barbara Liskov and Jeannette Wing, "A Behavioral Notion of Subtyping".' }
  ]
});
