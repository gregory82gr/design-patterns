/* LABS, project 1: Brew & Byte café (junior). Five sprints from a god class to a small, open design. */
(function () {
  const { cls, line, poly, note, small, T, G } = DPS.uk;
  const base = { section: 'labs', category: 'Junior' };
  const S = (n, slug, extra) => Object.assign({ proj: 'cafe', n, prefix: 'Cafe', folder: `labs/01-cafe/sprint-${n}-${slug}` }, extra);

  /* ================= Project page ================= */
  DPS.registerPattern(Object.assign({}, base, {
    id: 'lab-cafe', kind: 'labproject', name: 'Brew & Byte: the project',
    tagline: 'Inherit a working but untestable till, and grow it into a design that welcomes change.',
    project: {
      story: `<p>Brew & Byte is a small café with one till. The till software was written in a weekend by the owner\u2019s nephew. It works: it prices orders, applies discounts, prints receipts, tells the kitchen what to bake and emails receipts. It is also one method of about a hundred lines, and every change request now takes a week and breaks something else.</p>
<p>You have just been hired as the café\u2019s first developer. Over five sprints the owner will ask for exactly the kind of changes real businesses ask for: a new discount every month, new extras every season, new systems that want to know about orders, and finally a second shop. Each request is a little harder than the last, and each one is much easier if the previous sprint was done well.</p>`,
      cast: [
        ['Maria (owner)', 'Writes the tickets. Knows coffee, not code. Changes her mind about discounts.'],
        ['Nikos (barista)', 'Uses the till all day. Reports bugs in the form \u201Cit charged a student twice\u201D.'],
        ['You', 'Junior developer. You know C# classes, interfaces and LINQ; you have read the SOLID and GoF sections of this app.'],
        ['The reviewer', 'A senior developer who reviews every sprint in the Reflect tab.']
      ],
      start: `<p>Sprint 1\u2019s <code>starter/</code> folder contains <code>OrderProcessor.Process(orderText, customerType, email)</code>: parsing, prices, extras, discounts, the receipt layout, a log file, kitchen tickets and emails, all in one method. It reads <code>DateTime.Now</code> directly and writes to a file on disk, so the most important rule in the shop, happy hour, cannot be tested at all.</p>
<p>Next to it is <code>Cafe.Tests</code>: characterization tests that pin down what the till does today. They are your safety net and must stay green in every sprint, unless a ticket deliberately changes the behavior they record.</p>`,
      howto: `<ol>
<li>Read the <b>Brief</b>: the ticket and its acceptance criteria.</li>
<li>Do the <b>Diagnose</b> tab before writing code: find the smells yourself, then compare.</li>
<li>Sketch your design on paper, then open <b>Design</b> to compare it with ours, alternatives included.</li>
<li><b>Refactor</b> in small steps, running <code>Cafe.Tests</code> after each one.</li>
<li>Make <code>Cafe.Spec</code> compile, then go green, test by test (<b>Tests</b> tab).</li>
<li>Only then open the reference solution, and do the <b>Reflect</b> tab honestly.</li>
</ol>
<p>Each sprint folder is self-contained: its <code>starter/</code> is the previous sprint\u2019s reference solution. If your own sprint 2 went badly, you can start sprint 3 from a clean, working base.</p>
<p>Use git: one branch per sprint, one commit per refactoring step. Being able to go back one step is what makes refactoring safe.</p>`,
      shock: `<ul>
<li><b>Sprint 1</b> looks easy until you try to test happy hour and realize you cannot control time. Hidden dependencies are the first lesson.</li>
<li><b>Sprint 3</b> has a ticket that changes a characterization test. Deciding when a \u201Cgolden master\u201D may change is a real-world skill.</li>
<li><b>Sprint 4</b> asks what happens when one subscriber throws. Most first attempts lose the sale.</li>
<li><b>Sprint 5</b> asks for a second shop, and every shortcut you took in sprints 1 to 4 comes back as an <code>if (branch == "airport")</code>.</li>
</ul>`
    }
  }));

  /* ================= Sprint 1 ================= */
  const s1before =
    G('god', cls('god', 230, 20, 390, 'OrderProcessor', ['_+ Log : List<string>'], ['+ Process(orderText, customerType, email) : string'])) +
    G('now', cls('now', 20, 190, 170, 'DateTime', null, ['_+ Now : DateTime'], { stereo: 'static', c: 'c-rose' }) + line(320, 122, 105, 190, { dash: true, label: '\u00ABreads\u00BB', lx: 180, ly: 150 })) +
    G('file', cls('file', 215, 190, 230, 'File', null, ['_+ AppendAllText(path, text)'], { stereo: 'static', c: 'c-rose' }) + line(400, 122, 330, 190, { dash: true, label: '\u00ABwrites\u00BB', lx: 395, ly: 160, la: 'start' })) +
    G('logs', cls('logs', 470, 190, 200, 'static List<string>', null, ['KITCHEN: ...', 'EMAIL ...'], { stereo: 'global state', c: 'c-rose' }) + line(520, 122, 570, 190, { dash: true, label: '\u00ABadds to\u00BB', lx: 555, ly: 150, la: 'start' })) +
    G('switches', note('switches', 660, 20, 220, 'Inside Process():\n\u2022 parsing\n\u2022 a switch of prices\n\u2022 an if-chain of extras\n\u2022 two discounts\n\u2022 receipt layout\n\u2022 side effects'));

  const s1after =
    G('proc', cls('proc', 300, 20, 320, 'OrderProcessor', ['- clock : IClock', '- orderLog : IOrderLog', '- menu : Menu', '- calculator : PriceCalculator'], ['+ Process(text, customer, email) : string'])) +
    G('clock', cls('clock', 10, 230, 150, 'IClock', null, ['+ Now : DateTime'], { stereo: 'interface' }) + line(320, 144, 85, 230) +
      cls('sysclock', 10, 360, 150, 'SystemClock', null, ['+ Now'], { c: 'c-green' }) + line(85, 360, 85, 294, { end: 'tri', dash: true })) +
    G('olog', cls('olog', 170, 230, 150, 'IOrderLog', null, ['+ Write(entry)'], { stereo: 'interface' }) + line(390, 144, 245, 230) +
      cls('filelog', 170, 360, 150, 'FileOrderLog', ['- path : string'], ['+ Write(entry)'], { c: 'c-green' }) + line(245, 360, 245, 294, { end: 'tri', dash: true })) +
    G('parser', cls('parser', 330, 230, 170, 'OrderParser', null, ['_+ Parse(text)'], { stereo: 'static', c: 'c-violet' }) + line(450, 144, 415, 230)) +
    G('menu', cls('menu', 510, 230, 170, 'Menu', null, ['+ Price(OrderLine)'], { c: 'c-violet' }) + line(540, 144, 595, 230)) +
    G('calc', cls('calc', 690, 230, 190, 'PriceCalculator', null, ['+ Calculate(\u2026) : Bill'], { c: 'c-violet' }) + line(610, 130, 785, 230)) +
    G('fmt', cls('fmt', 560, 360, 190, 'ReceiptFormatter', null, ['_+ Format(Bill)'], { stereo: 'static', c: 'c-violet' }) + poly([[620, 90], [900, 90], [900, 330], [655, 330], [655, 360]], {})) +
    G('records', note('records', 330, 360, 210, 'Data passed between them:\nOrderLine \u2192 PricedLine \u2192 Bill\n(immutable records)'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'cafe-1', kind: 'sprint', name: 'Sprint 1: Make it testable',
    tagline: 'You cannot refactor what you cannot test. Pull the hidden dependencies out of the god class.',
    sprint: S(1, 'testable', {
      difficulty: 2, hours: '3\u20134 hours', practices: ['srp', 'dip'],
      prereq: 'Read the SRP and DIP pages first if \u201Cdepend on abstractions\u201D does not yet mean something concrete to you.',
      brief: {
        id: 'BB-101', from: 'Maria, owner',
        subject: 'Students say happy hour is broken. Is it?',
        body: `<p>Hi! Three students complained yesterday that they didn\u2019t get the happy hour discount at 16:10. Nikos says the till is right. I don\u2019t know who to believe.</p>
<p>Can you make sure happy hour works (20% off drinks from 15:00 to 16:59) and that it is <em>checked automatically</em>, so this never becomes an argument again? Also the accountant says the <code>orders.log</code> file keeps appearing in weird folders.</p>
<p>Please don\u2019t change anything customers see. The receipts must stay exactly the same.</p>`,
        acceptance: [
          'Happy hour takes 20% off drink lines from 15:00 up to, not including, 17:00.',
          'Food is never discounted by happy hour.',
          'The till can be given a clock, so tests can choose the time.',
          'Each order is written to an order log that tests can replace with an in-memory one.',
          'Parsing, pricing, discount calculation and receipt formatting can each be tested on their own.',
          'Every characterization test stays green: receipts are byte-for-byte the same.'
        ],
        constraints: [
          '<code>new OrderProcessor()</code> must keep working exactly as before (production code calls it).',
          'Do not touch the kitchen and email code yet (that is sprint 4).',
          'No mocking library. Write the two fakes by hand; they are five lines each.'
        ]
      },
      diagnose: {
        file: 'Cafe/OrderProcessor.cs',
        intro: `<p>The first reflex is to start extracting classes. Resist it. First, answer one question: <b>why can\u2019t I write a test for happy hour today?</b> The answer tells you which seam to cut first.</p>`,
        smells: [
          { t: 'Hidden dependency on the clock', find: ['DateTime.Now'], html: '<p><code>DateTime.Now</code> is read in the middle of the method. A test cannot choose the time, so the most important business rule is untestable, and a test written at 15:30 would fail at 18:00. This is the <b>Dependency Inversion</b> violation that blocks everything else.</p>' },
          { t: 'Side effect on the file system', find: ['File.AppendAllText'], html: '<p>Every call writes <code>orders.log</code> in the current directory. Tests leave files behind and can fail on a read-only disk. The accountant\u2019s \u201Cweird folders\u201D are the different working directories the till was started from.</p>' },
          { t: 'Global mutable state', find: ['public static List<string> Log', 'Log.Add'], html: '<p>A public static list is shared by every instance and every test. Two tests running in parallel see each other\u2019s entries. Note it, but leave it for sprint 4.</p>' },
          { t: 'Seven responsibilities in one method', find: ['Split(', 'switch (item)', 'if (extra ==', 'happy hour', 'students get', 'sb.AppendLine'], html: '<p>Parsing, menu prices, extras, discounts, layout, persistence, notifications. Each is a separate <b>reason to change</b> (SRP): the accountant, the barista, marketing and the designer all edit the same method.</p>' },
          { t: 'Duplicated formatting', find: ['PadRight(30)'], html: '<p>The same <code>PadRight(30)</code> / <code>ToString("0.00")</code> code appears five times. If the receipt width changes, you will miss one.</p>' },
          { t: 'Primitive obsession', find: ['string customerType', '"student"'], html: '<p>The customer type is a string compared with <code>"student"</code>. A typo (<code>"Student"</code>) silently gives no discount. Note it; it is not this sprint\u2019s job, but a reviewer will ask about it.</p>' }
        ],
        questions: [
          ['Which smell must be fixed first, and why that one?', '<p>The clock. Until time is controllable, you cannot write the test that proves happy hour works, and without that test every other refactoring of the discount code is unprotected. <em>Make the change easy, then make the easy change.</em></p>'],
          ['The characterization tests only use food. Why?', '<p>Because any test with a drink depends on the time of day it runs. The author of the tests had to avoid drinks entirely: that is what an untestable dependency does to a test suite. Notice the skipped test at the bottom of the file.</p>'],
          ['Is the method \u201Ctoo long\u201D? Is that the real problem?', '<p>Length is a symptom. The real problem is that unrelated decisions are tangled together and depend on things the caller cannot control. A 100-line method that only computed prices would be fine to split later.</p>'],
          ['Why keep the parameterless constructor?', '<p>Other code (the real till UI) calls <code>new OrderProcessor()</code>. Refactoring means changing structure <em>without</em> changing behavior for existing callers. The new constructor is an extra door for tests, not a replacement.</p>']
        ]
      },
      design: {
        intro: `<p>Two moves. First, <b>invert the two hidden dependencies</b>: the processor receives an <code>IClock</code> and an <code>IOrderLog</code> instead of reaching for <code>DateTime.Now</code> and <code>File</code>. Second, <b>split by reason to change</b>: parsing, menu, money rules and layout become four small classes that the processor coordinates. Data flows between them as immutable records.</p>`,
        figures: [
          { title: 'Before: one class, three hidden dependencies', w: 890, h: 270, svg: s1before, parts: {
            god: ['OrderProcessor', 'One public method doing everything. The only seam a test has is the string it returns.'],
            now: ['DateTime.Now', 'A static call: impossible to replace from a test.'],
            file: ['File', 'A side effect on the real disk on every call.'],
            logs: ['Static Log', 'Global mutable state shared by all instances and tests.'],
            switches: ['Inside the method', 'Seven responsibilities, each a different reason to change.'] } },
          { title: 'After: a coordinator and four focused collaborators', w: 910, h: 440, svg: s1after, parts: {
            proc: ['OrderProcessor', 'Coordinates: read the clock once, parse, price, calculate, log, format. No business rule lives here any more.'],
            clock: ['IClock', 'The abstraction the processor depends on (DIP). Production uses SystemClock; tests use a FakeClock.'],
            olog: ['IOrderLog', 'Where order records go. FileOrderLog in production, an in-memory list in tests.'],
            parser: ['OrderParser', 'Text in, OrderLines out. Pure, so static is fine.'],
            menu: ['Menu', 'Knows items, extras and their prices.'],
            calc: ['PriceCalculator', 'Pure money rules: given lines, customer type and time, returns a Bill. It receives the time; it never reads a clock.'],
            fmt: ['ReceiptFormatter', 'Only layout: the PadRight code now exists once.'],
            records: ['Records', 'OrderLine, PricedLine and Bill carry data between steps, so each class can be tested with hand-made input.'] } }
        ],
        decisions: [
          ['Why an IClock interface and not a DateTime parameter on Process?', '<p>A parameter would change the public API that production code calls, and every caller would have to pass <code>DateTime.Now</code>. An injected clock keeps the API and gives tests control. (.NET 8 ships <code>TimeProvider</code> for exactly this; we write our own two-line interface so you see that there is no magic.)</p>'],
          ['Why does PriceCalculator take a DateTime and not an IClock?', '<p>The calculator does not need to <em>ask</em> for the time, it needs to <em>know</em> it. Passing the value makes it a pure function: same input, same output, no setup in tests. The processor reads the clock once and passes the same instant to every step.</p>'],
          ['Static or instance classes?', '<p><code>OrderParser</code> and <code>ReceiptFormatter</code> are pure and have no configuration, so static is honest. <code>Menu</code> and <code>PriceCalculator</code> are instances because sprints 2 and 5 will give them configuration. Do not make everything an interface \u201Cjust in case\u201D: only the things a test must replace (clock, log).</p>'],
          ['Rejected: a mocking library', '<p>Moq or NSubstitute would work, but here a fake is five lines and reads better than mock setup. Reach for a library when fakes start needing behavior.</p>']
        ],
        hints: [
          '<p>Start with the clock only. Add <code>IClock</code>, a <code>SystemClock</code>, a second constructor, and replace both <code>DateTime.Now</code> reads with one <code>var now = _clock.Now;</code> at the top. Run the tests. Then the order log, the same way.</p>',
          '<p>Extract the formatting first: it is the safest extraction because the characterization tests check every character of it. Then pricing, then parsing.</p>',
          '<p>The tests name every type you need: <code>OrderLine</code>, <code>PricedLine</code>, <code>Bill</code>, <code>Discount</code>, <code>Menu.Price</code>, <code>PriceCalculator.Calculate(lines, customerType, now)</code>, <code>ReceiptFormatter.Format(bill)</code>. Use records for the data types; the tests compare them with <code>Equal</code>.</p>'
        ]
      },
      refactor: {
        intro: '<p>Every step below leaves the code compiling and <code>Cafe.Tests</code> green. Commit after each one.</p>',
        steps: [
          'Add <code>IClock</code> and <code>SystemClock</code>. Add the constructor <code>OrderProcessor(IClock, IOrderLog)</code> and make the parameterless one call it with the real implementations.',
          'Replace the two <code>DateTime.Now</code> reads with a single <code>var now = _clock.Now;</code> at the top of <code>Process</code>. (Reading it twice was a bug: at 16:59:59.999 the two reads can disagree.)',
          'Introduce <code>IOrderLog</code>/<code>FileOrderLog</code> and move <code>File.AppendAllText</code> behind it.',
          'Extract <code>Money.Format</code> and a <code>Row(label, amount)</code> helper. Then move the whole layout into <code>ReceiptFormatter.Format(Bill)</code>, introducing the <code>Bill</code> and <code>Discount</code> records.',
          'Extract <code>PriceCalculator.Calculate</code>: subtotal, happy hour, student. It takes <code>now</code> as a parameter.',
          'Extract <code>Menu.Price(OrderLine)</code> with the item switch and the extras, returning a <code>PricedLine</code>.',
          'Extract <code>OrderParser.Parse</code>. <code>Process</code> is now about ten lines of coordination.',
          'Make the Spec project compile (it needs the two fakes in TestDoubles.cs, already provided) and run it.'
        ],
        mistakes: [
          'Extracting everything at once and then spending an hour finding which move changed a receipt. Small steps are faster.',
          'Making <code>PriceCalculator</code> depend on <code>IClock</code>. It works, but every calculator test now needs a fake clock for a value it could have received.',
          'Changing a rounding detail while extracting (for example rounding the subtotal). The characterization tests catch it; do not \u201Cfix\u201D them, fix the code.',
          'Deleting the parameterless constructor because \u201Ctests don\u2019t use it\u201D. Production does.',
          'Leaving <code>DateTime.Now</code> in one place, for example in the log entry. Search the solution for it when you think you are done.'
        ],
        first: ['Cafe/OrderProcessor.cs', 'Cafe/Clock.cs', 'Cafe/PriceCalculator.cs'],
        after: '<p>Notice what the processor no longer knows: prices, discount percentages, the receipt layout, the file name. Each of those now has exactly one home.</p>'
      },
      tests: {
        intro: `<p><code>Cafe.Spec</code> describes the sprint in executable form. On the starter it does not even compile: the types it uses do not exist yet. That is normal in test-first work; the compiler errors are your to-do list.</p>
<p>The two test doubles you need (<code>FakeClock</code>, <code>InMemoryOrderLog</code>) are in <code>TestDoubles.cs</code>. From sprint 2 on, they move into <code>Cafe.Tests</code> together with this sprint\u2019s tests: the regression suite grows every sprint.</p>`,
        run: '<p>Run the regression suite first (green), then the spec (red). Make the spec compile, then turn its tests green one by one. Finish with <code>dotnet test</code> on the whole solution.</p>',
        challenge: '<p>Write <code>Happy_hour_and_student_discount_both_apply</code>: a student buying a latte at 15:30. What does the till do today: does it apply both discounts? Write the test to record the current behavior (it does stack them). Keep it: in sprint 2 marketing will change this rule, and your test will tell you exactly when behavior changed.</p>'
      },
      reflect: {
        questions: [
          ['What made happy hour testable: the new classes, or something else?', '<p>The inverted dependency. Even with all the classes extracted, one <code>DateTime.Now</code> left inside the calculator would make it untestable again. Structure helps; controlling inputs is what matters.</p>'],
          ['Your processor has two constructors. Is that a smell?', '<p>It is a deliberate compromise: a <em>poor man\u2019s dependency injection</em>. In an app with a DI container you would register <code>IClock</code> and remove the parameterless constructor. In a library used by old code, keeping it is kinder.</p>'],
          ['Which class will change in sprint 2 when marketing adds a discount?', '<p><code>PriceCalculator</code>, and only it. That is progress compared with the god class, but notice it is still a class that must be <em>edited</em> for each new rule. Sprint 2 removes that too.</p>']
        ],
        review: [
          { code: 'public class PriceCalculator\n{\n    public Bill Calculate(IReadOnlyList<PricedLine> lines, string customerType)\n    {\n        var now = DateTime.Now;\n        ...', comment: '<p>The clock came back in through the side door. Tests for this class will pass or fail depending on when they run. Take <code>now</code> as a parameter.</p>' },
          { code: 'public interface IReceiptFormatter { string Format(Bill bill); }\npublic interface IOrderParser { ... }\npublic interface IMenu { ... }', comment: '<p>Interfaces for everything is not DIP, it is ceremony. Nothing needs to replace the formatter in a test: it is pure and fast. Introduce an interface when a second implementation or a test double actually needs it.</p>' },
          { code: 'var receipt = till.Process("latte", "regular", null);\nAssert.Contains("2.72", receipt);', comment: '<p>Too loose: \u201C2.72\u201D could appear anywhere, even inside another number. Assert the whole line, including the label, as the spec does.</p>' }
        ],
        rubric: [
          'All tests in <code>Cafe.Tests</code> and <code>Cafe.Spec</code> are green.',
          'There is no <code>DateTime.Now</code> and no <code>File.</code> call left in the classes that contain business rules.',
          'I can explain, in one sentence each, the single responsibility of every new class.',
          'I committed in small steps and could go back to any of them.',
          'I wrote the extra test from the Tests tab.'
        ],
        next: '<p>Sprint 2: marketing discovers that discounts can be changed every month. Your <code>PriceCalculator</code> is about to become a place of constant edits, unless you make it closed for modification.</p>'
      }
    })
  }));

  /* ================= Sprint 2 ================= */
  const s2after =
    G('calc', cls('calc', 20, 30, 310, 'PriceCalculator', ['- rules : IReadOnlyList<IDiscountRule>'], ['+ Calculate(lines, ctx) : Bill'])) +
    G('irule', cls('irule', 440, 30, 300, 'IDiscountRule', null, ['+ Name : string', '+ AmountFor(lines, ctx) : decimal'], { stereo: 'interface' }) + line(330, 70, 440, 70, { start: 'dia', label: '1..*', lx: 390, ly: 62 })) +
    G('rules', cls('hh', 300, 200, 160, 'HappyHourRule', null, ['+ AmountFor(...)'], { c: 'c-green' }) + cls('st', 480, 200, 140, 'StudentRule', null, ['+ AmountFor(...)'], { c: 'c-green' }) + cls('tue', 640, 200, 180, 'TuesdayLatteRule', null, ['+ AmountFor(...)'], { c: 'c-green' }) +
      poly([[380, 200], [380, 170], [730, 170], [730, 200]], { end: 'none', dash: true }) + line(550, 200, 550, 170, { end: 'none', dash: true }) + line(590, 170, 590, 136, { end: 'tri', dash: true })) +
    G('ctx', cls('ctx', 20, 200, 230, 'PricingContext', ['+ Now : DateTime', '+ CustomerType : string'], null, { stereo: 'record', c: 'c-violet' })) +
    G('defaults', note('defaults', 20, 320, 330, 'DiscountRules.Default =\n  [ HappyHour, Student, TuesdayLatte ]\nThe only place that lists the rules\nin production. Best amount wins.')) +
    G('newrule', cls('newrule', 640, 310, 200, 'FreeCroissantOnFridays', null, ['+ AmountFor(...)'], { c: 'c-amber', stereo: 'written in a test' }) + line(740, 310, 740, 256, { end: 'none', dash: true }));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'cafe-2', kind: 'sprint', name: 'Sprint 2: Discounts keep changing',
    tagline: 'Turn each discount into a strategy, so a new promotion is a new class and nothing else.',
    sprint: S(2, 'discounts', {
      difficulty: 3, hours: '3 hours', practices: ['strategy', 'ocp'],
      brief: {
        id: 'BB-117', from: 'Maria, owner',
        subject: 'Tuesday latte deal + no more double discounts',
        body: `<p>Two things from the marketing meeting.</p>
<p><b>1. Tuesday latte deal.</b> On Tuesdays, lattes are 2-for-1: for every two lattes, the cheaper one is free. Five lattes means two free. Oat milk and extras count, so with a plain latte and an oat latte the plain one is free.</p>
<p><b>2. No stacking.</b> Students at happy hour were getting 20% off drinks <em>and</em> 10% off everything. From now on the customer gets the <b>single best</b> discount, and the receipt shows only that one.</p>
<p>Next month we want a Friday croissant offer, and maybe a loyalty discount after that. I don\u2019t want to wait a week each time!</p>`,
        acceptance: [
          'On Tuesdays every second latte (sorted by price, most expensive first) is free.',
          'The Tuesday offer ignores other drinks.',
          'Only the best single discount is applied; a tie keeps the first rule.',
          'Discount amounts are rounded to cents.',
          'A new discount rule can be added without editing <code>PriceCalculator</code> (a test proves it by adding one).',
          'The receipt shows the name of the applied discount.'
        ],
        constraints: [
          'Keep <code>Calculate(lines, customerType, now)</code> working: sprint 1 tests use it.',
          'Keep the existing rule names (\u201CHappy hour discount\u201D, \u201CStudent discount\u201D): they are printed on receipts.'
        ]
      },
      diagnose: {
        file: 'Cafe/PriceCalculator.cs',
        note: 'This is your sprint 1 result: much better than the god class, and about to hurt.',
        intro: `<p>Sprint 1 gave the money rules a home. Now ask what happens to that home over a year of promotions. Imagine the file after six more <code>if</code> blocks, a \u201Cbest of\u201D comparison and a rule that depends on the day of the week.</p>`,
        smells: [
          { t: 'Each rule is an if-block in one method', find: ['if (now.Hour', 'if (customerType'], html: '<p>Every new promotion means editing this method, re-testing all the others, and merge conflicts when two people add promotions in the same week. The class is <b>open for modification</b>, the opposite of what OCP asks.</p>' },
          { t: 'Discounts stack by accident', find: ['discounts.Add'], html: '<p>Both blocks add to the same list, so a student at happy hour gets both. Nobody decided this; it is a consequence of the code shape. The business now wants a policy: best single discount.</p>' },
          { t: 'Inputs are growing', find: ['Calculate(IReadOnlyList<PricedLine> lines, string customerType, DateTime now)'], html: '<p>Customer type and time today; next month the day of week (already inside <code>now</code>), then a loyalty tier. Each new input would change every rule\u2019s signature. Group them in one context object.</p>' }
        ],
        questions: [
          ['What varies here, and what stays the same?', '<p>What varies: <em>how much</em> discount a rule gives for an order. What stays: computing the subtotal, asking the rules, choosing the best, building the bill. Strategy isolates the part that varies behind an interface.</p>'],
          ['Is a list of Func<lines, ctx, decimal> enough instead of an interface?', '<p>It would work for the amount, but each rule also has a <b>name</b> printed on the receipt, and soon may have a description or a validity period. When a behavior carries data and identity, a small interface reads better than a tuple of delegates.</p>'],
          ['Who decides which rules are active?', '<p>Not the calculator. Someone outside composes the list (here <code>DiscountRules.Default</code>; in sprint 5 each branch). That is the second half of OCP: the code that <em>chooses</em> strategies is separate from the code that <em>uses</em> them.</p>']
        ]
      },
      design: {
        intro: '<p>The calculator keeps the algorithm skeleton and delegates the varying part to <code>IDiscountRule</code> strategies. A <code>PricingContext</code> record carries every fact a rule may need. The \u201Cbest one wins\u201D policy lives in exactly one place.</p>',
        figures: [{ title: 'Discounts as strategies', w: 860, h: 400, svg: s2after, parts: {
          calc: ['PriceCalculator', 'Computes the subtotal, asks every rule for its amount, keeps the best positive one. Has no idea which rules exist.'],
          irule: ['IDiscountRule', 'The Strategy interface: a name for the receipt and an amount for an order.'],
          rules: ['Concrete rules', 'One class per promotion. Each one is a few lines and has its own tests.'],
          ctx: ['PricingContext', 'Everything a rule may look at. Adding a field later does not change any rule\u2019s signature.'],
          defaults: ['DiscountRules.Default', 'The composition: the one list that says which promotions are active.'],
          newrule: ['A rule written in a test', 'The spec defines a brand-new rule inside the test project and passes it in. If that works, the calculator is truly closed for modification.'] } }],
        decisions: [
          ['Best-of policy inside the calculator, or a composite rule?', '<p>You could write a <code>BestOfRule : IDiscountRule</code> that wraps other rules (a Composite). That is elegant when policies themselves vary (best-of here, stacking there). With one policy, a <code>MaxBy</code> in the calculator is simpler. Remember the option for sprint 5.</p>'],
          ['Should rules round?', '<p>No: the calculator rounds every rule\u2019s amount once. Rounding in each rule duplicates a policy and invites inconsistencies.</p>'],
          ['Why does the Tuesday rule take lines, not just a total?', '<p>Because \u201Cthe cheaper one is free\u201D needs unit prices. Giving rules the full lines costs nothing and avoids a redesign for the next clever promotion.</p>']
        ],
        hints: [
          '<p>Create the interface and move the existing two <code>if</code> blocks into <code>HappyHourRule</code> and <code>StudentRule</code> first, keeping stacking. All old tests stay green. Then switch to best-of: only the spec should change color.</p>',
          '<p>For Tuesday: expand each latte line into <code>Quantity</code> copies of its unit price (<code>SelectMany</code> + <code>Enumerable.Repeat</code>), sort descending, and sum the items at odd indexes.</p>',
          '<p><code>MaxBy</code> returns the first maximum, which gives you the tie rule for free. Filter out zero amounts first so no \u201C-0.00\u201D line is printed.</p>'
        ]
      },
      refactor: {
        intro: '<p>Move behavior first, change behavior second. That way you can tell which commit changed a receipt.</p>',
        steps: [
          'Add <code>PricingContext</code> and a <code>Calculate(lines, ctx)</code> overload; make the old signature call it.',
          'Add <code>IDiscountRule</code>. Move happy hour into <code>HappyHourRule</code>; the calculator loops over a list containing it. Tests green.',
          'Same for <code>StudentRule</code>. The calculator has no <code>if</code> about discounts any more. Tests green (still stacking).',
          'Add the constructor <code>PriceCalculator(IEnumerable&lt;IDiscountRule&gt;)</code> and <code>DiscountRules.Default</code>; the parameterless constructor uses the defaults.',
          'Change the policy to best-of. Run the spec: the stacking tests turn green.',
          'Add <code>TuesdayLatteRule</code> to the defaults, test first.'
        ],
        mistakes: [
          'Putting the day-of-week check in the calculator (\u201Cif Tuesday, add the latte rule\u201D). Then the calculator knows promotions again.',
          'Writing <code>rules.Max(r => r.AmountFor(...))</code> and losing the rule name. You need the winning rule, not only the amount: <code>MaxBy</code>.',
          'Rounding before comparing in one rule and after in another, so the \u201Cbest\u201D depends on rounding.',
          'A static mutable <code>List&lt;IDiscountRule&gt;</code> that tests add rules to. Tests then affect each other.'
        ],
        first: ['Cafe/PriceCalculator.cs', 'Cafe/DiscountRules.cs']
      },
      tests: {
        intro: '<p>The spec tests the calculator directly with hand-made <code>PricedLine</code>s, plus one end-to-end receipt. Look at <code>A_new_rule_needs_no_change_to_the_calculator</code>: a test that proves a design property (OCP), not just a result.</p>',
        run: '<p>From this sprint on, <code>Cafe.Tests</code> also contains sprint 1\u2019s spec: 18 tests that must stay green while you work.</p>',
        challenge: '<p>Marketing asks: \u201CWhat if two rules give exactly the same amount?\u201D Write <code>On_a_tie_the_first_rule_in_the_list_wins</code> with two test-only rules returning 1.00 each, and check the receipt shows the first one\u2019s name.</p>'
      },
      reflect: {
        questions: [
          ['How many files change to add the Friday croissant offer now?', '<p>Two: a new rule class, and one line in <code>DiscountRules.Default</code>. Zero changes to the calculator or to existing rules. That is OCP, measured.</p>'],
          ['Where did the switch statement go?', '<p>It became polymorphism: instead of the calculator deciding which formula to apply, each object knows its own formula. The \u201Cswitch\u201D is now the list of rules.</p>'],
          ['When would Strategy be overkill here?', '<p>With one discount that has not changed in years. The pattern pays when the variation is real and frequent, which the ticket explicitly says it is.</p>']
        ],
        review: [
          { code: 'public enum DiscountType { HappyHour, Student, TuesdayLatte }\n\ndecimal Amount(DiscountType t, ...) => t switch\n{\n    DiscountType.HappyHour => ...,\n    ...', comment: '<p>This moves the if-chain into a switch: every new promotion still edits this method and the enum. Strategy means each variation is its own type.</p>' },
          { code: 'public sealed class StudentRule : IDiscountRule\n{\n    public decimal AmountFor(...) =>\n        Math.Round(lines.Sum(l => l.LineTotal) * 0.10m, 2);', comment: '<p>Rounding here duplicates the calculator\u2019s policy, and <code>Math.Round</code> defaults to banker\u2019s rounding (0.125 \u2192 0.12). Return the exact amount; let one place round.</p>' }
        ],
        rubric: [
          'All tests are green, including sprint 1\u2019s.',
          '<code>PriceCalculator</code> contains no promotion-specific code.',
          'I wrote the tie test from the Tests tab.',
          'I can explain the difference between Strategy and a switch statement to a classmate.'
        ],
        next: '<p>Sprint 3: the summer menu brings soy milk, whipped cream, size large and allergens. The extras code in <code>Menu</code> is about to explode.</p>'
      }
    })
  }));

  /* ================= Sprint 3 ================= */
  const s3after =
    G('iprod', cls('iprod', 300, 20, 260, 'IProduct', null, ['+ Description : string', '+ Cost : decimal', '+ Allergens : IReadOnlySet<string>', '+ IsDrink : bool'], { stereo: 'interface' })) +
    G('baseprod', cls('baseprod', 40, 220, 220, 'BaseProduct', null, ['+ Description, Cost, ...'], { c: 'c-green' }) + poly([[150, 220], [150, 190], [430, 190], [430, 132]], { end: 'tri', dash: true })) +
    G('deco', cls('deco', 440, 220, 260, 'ProductDecorator', ['# Inner : IProduct'], ['+ virtual Description => Inner...', '+ virtual Cost => Inner.Cost'], { abstract: true, c: 'c-violet' }) +
      poly([[570, 220], [570, 190], [430, 190]], { end: 'none', dash: true }) +
      poly([[700, 260], [740, 260], [740, 60], [560, 60]], { start: 'dia', end: 'open', label: 'inner', lx: 750, ly: 160, la: 'start' })) +
    G('concrete', cls('shot', 300, 400, 120, 'ExtraShot', null, ['+ Cost +0.60'], { c: 'c-violet' }) + cls('plant', 435, 400, 150, 'PlantMilk', null, ['+ Allergens: -milk'], { c: 'c-violet' }) +
      cls('large', 600, 400, 120, 'Large', null, ['+ Cost \u00D71.25'], { c: 'c-violet' }) + cls('cream', 735, 400, 140, 'WhippedCream', null, ['+ Allergens: +milk'], { c: 'c-violet' }) +
      poly([[360, 400], [360, 370], [805, 370], [805, 400]], { end: 'none' }) + line(510, 400, 510, 370, { end: 'none' }) + line(660, 400, 660, 370, { end: 'none' }) + line(570, 370, 570, 334, { end: 'tri' })) +
    G('chain', T(40, 520, 'latte+oat+shot+large builds:', { cls: 'fbold fsm', a: 'start' }) + T(40, 542, 'Large( ExtraShot( PlantMilk( Latte ) ) )', { cls: 'fm', a: 'start' }) + T(40, 562, 'Cost: ((3.40 + 0.40) + 0.60) \u00D7 1.25 = 5.50', { cls: 'fsm', a: 'start' }));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'cafe-3', kind: 'sprint', name: 'Sprint 3: The summer menu',
    tagline: 'Extras that change price, description and allergens in different ways: wrap, don\u2019t branch.',
    sprint: S(3, 'extras', {
      difficulty: 4, hours: '4 hours', practices: ['decorator', 'ocp', 'lsp'],
      brief: {
        id: 'BB-131', from: 'Maria, owner',
        subject: 'Summer menu + allergens (the inspector is coming!)',
        body: `<p>Summer menu starts next month:</p>
<ul><li><b>Soy milk</b> (+0.40, like oat), <b>whipped cream</b> (+0.50) and <b>large</b> size (+25% of the drink, extras included, rounded to cents).</li>
<li>\u201Ccream\u201D used to be refused by the till. Now it is a real extra.</li></ul>
<p>And the important one: the food safety inspector wants us to show <b>allergens</b> for everything we sell. Latte and cappuccino contain milk; muffin has gluten and egg; croissant gluten and milk. Oat milk means oats <em>instead of</em> milk, soy means soy instead of milk. Whipped cream adds milk back.</p>
<p>Large is always the whole drink, so \u201Clatte, large, extra shot\u201D costs the same as \u201Clatte, extra shot, large\u201D.</p>`,
        acceptance: [
          'Every product has a description, a cost, a set of allergens and knows whether it is a drink.',
          'Each extra is applied by wrapping the product; extras stack in the order typed.',
          'Plant milks replace the milk allergen; whipped cream adds milk.',
          'Large costs 25% more than everything inside it and is always applied last.',
          'Priced lines carry the allergens.',
          'A new extra can be written outside the Cafe project, as a new class, without editing the menu\u2019s code paths.',
          'Old validation still holds: no extras on food, no shots in tea, unknown extras are refused.'
        ],
        constraints: [
          'The receipt format does not change (the extras just appear in the description).',
          'One characterization test (<code>latte+cream</code> refused) <b>must</b> change. Change it deliberately and say why in a comment.'
        ]
      },
      diagnose: {
        file: 'Cafe/Menu.cs',
        intro: `<p>Try to add the summer menu to the current <code>switch</code> before reading on, even just on paper. Allergens are where it breaks: \u201Cadd 0.40\u201D is additive, but \u201Creplace milk with oats\u201D and \u201C\u00D71.25 of everything so far\u201D are not.</p>`,
        smells: [
          { t: 'One switch knows every extra\u2019s effect', find: ['switch (extra)', 'case "oat"', 'case "shot"', 'case "syrup"'], html: '<p>Price, description and validation for every extra are interleaved in one loop. Adding allergens means a third concern in every case.</p>' },
          { t: 'Effects that are not additive', find: ['price +=', 'description +='], html: '<p>The loop assumes each extra adds to a running total. \u201CLarge\u201D multiplies, \u201Coat\u201D replaces an allergen. Those effects depend on what came before, which is exactly what wrapping models.</p>' },
          { t: 'Rules hard-coded to item names', find: ['line.Item == "tea"'], html: '<p>\u201CNo shots in tea\u201D is a menu rule and can stay in the menu. Notice the difference between <em>which extras are allowed</em> (menu policy) and <em>what an extra does</em> (the extra\u2019s own behavior).</p>' }
        ],
        questions: [
          ['Would a price table (Dictionary<string, decimal>) of extras solve this?', '<p>For prices that add up, yes, and that is a legitimate simpler design. It fails for allergens that replace each other and for Large\u2019s multiplier. When effects compose in non-additive ways, each extra needs to see what it wraps: Decorator.</p>'],
          ['Why must Large be the outermost wrapper?', '<p>Because its cost is 25% of the cost of <em>everything inside it</em>. Wrapped inside an extra shot, it would not multiply the shot. Decorator order matters; the menu makes the order a business rule instead of an accident of typing.</p>'],
          ['Should IsDrink be overridable by decorators?', '<p>No. A decorated latte is still a drink. Keeping <code>IsDrink</code> non-virtual in the base decorator protects an invariant (Liskov: a decorator must be usable wherever the product is, with the same meaning).</p>']
        ]
      },
      design: {
        intro: '<p>Everything sold is an <code>IProduct</code>. A <code>ProductDecorator</code> is a product that wraps a product and, by default, changes nothing. Each extra overrides only what it changes. The menu builds the chain from the order line; the receipt and the calculator see only <code>IProduct</code> data.</p>',
        figures: [{ title: 'Extras as decorators', w: 900, h: 575, svg: s3after, parts: {
          iprod: ['IProduct', 'What every sellable thing offers. Calculator, receipt and allergen check see only this.'],
          baseprod: ['BaseProduct', 'The item itself: latte, muffin... with its base price and allergens.'],
          deco: ['ProductDecorator', 'Is an IProduct and has an IProduct. Its virtual members forward to Inner, so a concrete extra overrides only what it changes.'],
          concrete: ['Concrete extras', 'ExtraShot changes cost and description; PlantMilk also replaces an allergen; Large multiplies the inner cost; WhippedCream adds milk.'],
          chain: ['A built chain', 'Each layer asks the layer inside it, then adds its own effect.'] } }],
        decisions: [
          ['Who enforces \u201CLarge is last\u201D?', '<p>The menu, while building: it remembers \u201Clarge\u201D and wraps it at the end. The <code>Large</code> class itself does not check (it cannot see who wraps it). Composition rules belong to whoever composes.</p>'],
          ['Why is BaseProduct one class with data, not Latte, Muffin, ... classes?', '<p>The items differ only in data (name, price, allergens), not in behavior. Classes for data differences are an anti-pattern; a factory dictionary of <code>Func&lt;IProduct&gt;</code> keeps the menu data-driven.</p>'],
          ['Why recompute through the chain instead of caching Cost?', '<p>The chain is short and immutable, so recomputing is cheap and always correct. Cache only when a profiler says so.</p>']
        ],
        hints: [
          '<p>Start with the interface and <code>BaseProduct</code>, then a decorator base whose members are all <code>virtual</code> and forward to <code>Inner</code>. Write <code>ExtraShot</code> and pass the first spec test before touching the menu.</p>',
          '<p>For allergens: <code>Inner.Allergens.Except(new[] { "milk" }).Append("oats").ToHashSet()</code>.</p>',
          '<p>In the menu, map extra names to <code>Func&lt;IProduct, IProduct&gt;</code> wrappers. Loop over the extras, wrap, and apply Large after the loop.</p>'
        ]
      },
      refactor: {
        intro: '<p>This sprint replaces an algorithm instead of moving it, so lean on the tests even more.</p>',
        steps: [
          'Add <code>IProduct</code>, <code>BaseProduct</code> and <code>ProductDecorator</code>. Nothing uses them yet.',
          'Add <code>ExtraShot</code>, <code>Syrup</code> and an oat <code>PlantMilk</code>; make <code>Menu.Build(line)</code> create the chain for the existing three extras.',
          'Make <code>Menu.Price</code> use <code>Build</code>. Delete the old switch. Run all tests: receipts must be identical.',
          'Add allergens to base products and decorators; add the <code>Allergens</code> init property to <code>PricedLine</code>.',
          'Add <code>soy</code>, <code>cream</code> and <code>large</code>. Update the one characterization case on purpose, with a comment.'
        ],
        mistakes: [
          'A <code>Large</code> that multiplies only the base price (<code>Inner</code> of the innermost). It must multiply <code>Inner.Cost</code>, whatever is inside.',
          'Decorators that inherit from <code>BaseProduct</code> instead of wrapping: you get a class per combination again.',
          'Mutating a shared allergen set (<code>Inner.Allergens.Add("soy")</code>): the base product\u2019s set changes for every later order.',
          'Silently deleting the failing characterization test instead of updating it with a reason.'
        ],
        first: ['Cafe/Products.cs', 'Cafe/Menu.cs']
      },
      tests: {
        intro: '<p>Two kinds of tests: decorators tested directly by building chains by hand, and the menu tested through order text. <code>A_new_extra_is_just_a_new_decorator</code> writes <code>Honey</code> inside the test project: proof that the design is open for extension.</p>',
        run: '<p>Expect one <b>red</b> test in <code>Cafe.Tests</code> once cream works: <code>Invalid_orders_are_rejected("latte+cream")</code>. That red is correct: the business changed the rule. Update the case (the reference solution uses <code>latte+sprinkles</code>) and leave a comment.</p>',
        challenge: '<p>Write <code>Soy_on_tea_adds_soy_but_no_milk</code>. Then ask: should a plant milk on an espresso be allowed? Write down your answer; there is no test for it because the owner has not decided. Spotting undecided rules is part of the job.</p>'
      },
      reflect: {
        questions: [
          ['Count the classes. Did Decorator make the code bigger?', '<p>Yes, by a few small classes. In exchange, each extra\u2019s behavior is in one place and new extras do not touch existing code. More classes, less complexity per class: usually a good trade when change is frequent.</p>'],
          ['Where else in .NET do you meet Decorator?', '<p>Streams (<code>GZipStream(new FileStream(...))</code>), <code>DelegatingHandler</code> in HttpClient, and ASP.NET Core middleware. Same idea: wrap, forward, add.</p>'],
          ['You changed a golden-master test. How do you justify it in a pull request?', '<p>Point to the ticket (BB-131) that changed the rule, show that only that case changed, and that the new case still checks the \u201Cunknown extra\u201D path. A reviewer should never discover a changed test by surprise.</p>']
        ],
        review: [
          { code: 'public class LatteWithOatAndShot : Latte { ... }\npublic class LatteWithOat : Latte { ... }', comment: '<p>Inheritance per combination: 5 drinks \u00D7 2\u2075 extras = 160 classes. Composition (wrapping) is the whole point of Decorator.</p>' },
          { code: 'public override IReadOnlySet<string> Allergens\n{\n    get { var s = (HashSet<string>)Inner.Allergens; s.Remove("milk"); s.Add("oats"); return s; }\n}', comment: '<p>This mutates the inner product\u2019s set (and a cast hides it). The next order\u2019s plain latte now has no milk allergen. Always build a new set.</p>' }
        ],
        rubric: [
          'All tests green, with the one characterization case changed on purpose and commented.',
          'No class in my solution represents a combination of extras.',
          'Large works in any position in the order text.',
          'I wrote the soy-on-tea test and noted the undecided rule.'
        ],
        next: '<p>Sprint 4: the kitchen screen, a loyalty app, a customer display and email receipts all want to hear about orders. The static <code>Log</code> list is finally going away.</p>'
      }
    })
  }));

  /* ================= Sprint 4 ================= */
  const s4after =
    G('proc', cls('proc', 20, 30, 340, 'OrderProcessor', ['- listeners : IReadOnlyList<IOrderListener>'], ['+ Process(...) : string', '- Publish(OrderPlaced)  // try/catch each'])) +
    G('ilistener', cls('ilistener', 490, 30, 260, 'IOrderListener', null, ['+ OnOrderPlaced(OrderPlaced)'], { stereo: 'interface' }) + line(360, 70, 490, 70, { start: 'dia', label: '0..*', lx: 425, ly: 62 })) +
    G('event', cls('event', 20, 190, 300, 'OrderPlaced', ['+ Number : int', '+ Lines : IReadOnlyList<PricedLine>', '+ Total : decimal', '+ Email : string?', '+ At : DateTime'], null, { stereo: 'record', c: 'c-violet' }) + line(170, 142, 170, 190, { dash: true, label: '\u00ABcreates\u00BB', lx: 180, ly: 172, la: 'start' })) +
    G('subs', cls('k', 360, 200, 135, 'KitchenScreen', ['+ Tickets'], null, { c: 'c-green' }) + cls('e', 510, 200, 140, 'EmailReceipts', ['- gateway'], null, { c: 'c-green' }) + cls('l', 665, 200, 140, 'LoyaltyProgram', ['- points'], null, { c: 'c-green' }) +
      cls('d', 820, 200, 140, 'CustomerDisplay', ['+ Messages'], null, { c: 'c-green' }) +
      poly([[427, 200], [427, 170], [890, 170], [890, 200]], { end: 'none', dash: true }) + line(580, 200, 580, 170, { end: 'none', dash: true }) + line(735, 200, 735, 170, { end: 'none', dash: true }) + line(620, 170, 620, 94, { end: 'tri', dash: true })) +
    G('gw', cls('gw', 490, 330, 180, 'IEmailGateway', null, ['+ Send(to, subj, body)'], { stereo: 'interface' }) + line(580, 252, 580, 330, { end: 'open' })) +
    G('order', note('order', 20, 340, 320, 'In Process():\n1. parse, price, calculate\n2. write the order log  (the sale is a fact)\n3. publish OrderPlaced to each listener;\n   a failure is logged, never rethrown'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'cafe-4', kind: 'sprint', name: 'Sprint 4: Everybody wants to know',
    tagline: 'The till announces orders; the kitchen, email, loyalty and display listen, and one broken listener breaks nothing.',
    sprint: S(4, 'listeners', {
      difficulty: 5, hours: '4\u20135 hours', practices: ['observer', 'srp', 'dip'],
      brief: {
        id: 'BB-142', from: 'Maria, owner',
        subject: 'Kitchen screen, loyalty app, customer display, and the email outage',
        body: `<p>We bought a kitchen screen, signed up for a loyalty app and put a display above the counter. All three need to know about each order:</p>
<ul><li><b>Kitchen</b>: one ticket per food line, like \u201C#17: 2 x Muffin\u201D. No drinks.</li>
<li><b>Loyalty</b>: 1 point per whole euro of the total, per email address.</li>
<li><b>Display</b>: \u201COrder #17 is being prepared\u201D.</li>
<li><b>Email receipts</b> as before, but the subject should have the order number.</li></ul>
<p>Last Saturday the email server was down and <b>the till refused to sell anything</b> for an hour. That must never happen again. If email (or anything else) fails, sell the coffee and write a warning in the order log.</p>`,
        acceptance: [
          'Orders get numbers 1, 2, 3... per till.',
          'The kitchen gets one ticket per food line, and only food.',
          'An email receipt is sent only when an address is given.',
          'Loyalty gives one point per whole euro.',
          'A listener that throws does not stop the sale or the other listeners; a WARN line is written to the order log.',
          'Listeners are notified only after the order has been recorded.',
          'An invalid order notifies nobody.',
          'The static <code>Log</code> field no longer exists.'
        ],
        constraints: [
          'The till must not reference <code>KitchenScreen</code>, <code>LoyaltyProgram</code> or any other concrete listener.',
          'Adding a fifth listener next month must not change <code>OrderProcessor</code>.'
        ]
      },
      diagnose: {
        file: 'Cafe/OrderProcessor.cs',
        intro: '<p>Look at the end of <code>Process</code>. The kitchen and the email are hard-wired calls into a static list. Imagine adding three more systems there, each with its own failure mode.</p>',
        smells: [
          { t: 'The till knows every downstream system', find: ['Log.Add($"KITCHEN', 'Log.Add($"EMAIL'], html: '<p>Each new system that cares about orders means editing the till, and the till\u2019s tests now depend on email formats. The till should announce a fact and stop.</p>' },
          { t: 'Global static state', find: ['public static List<string> Log'], html: '<p>Shared across instances and tests. Remove it; the spec checks with reflection that it is gone.</p>' },
          { t: 'A failure anywhere fails the sale', find: ['return ReceiptFormatter.Format(bill);'], html: '<p>Any exception thrown before this line means the customer gets no receipt, although the order is already in the log. That is the Saturday outage.</p>' }
        ],
        questions: [
          ['C# events (event Action<OrderPlaced>) or an interface?', '<p>Both are Observer. Events are idiomatic for UI and in-process notifications, but a throwing handler stops the multicast invocation, and unsubscribing is easy to forget. An injected list of <code>IOrderListener</code> makes the subscribers explicit, testable and easy to wrap in try/catch one by one.</p>'],
          ['Why notify after writing the order log, not before?', '<p>Because listeners act on a <em>fact</em>. If the kitchen bakes a muffin for an order that then fails to record, the books and the kitchen disagree. Record first, then announce.</p>'],
          ['Why is OrderPlaced a record with read-only lists?', '<p>Every listener gets the same object. If one could change it, the next listener would see modified data, depending on registration order. Immutable events remove that whole class of bugs.</p>']
        ]
      },
      design: {
        intro: '<p>The till depends on one abstraction, <code>IOrderListener</code>, and receives a list of them. After recording the order it publishes an immutable <code>OrderPlaced</code> event to each listener inside its own try/catch.</p>',
        figures: [{ title: 'The till as a subject, four observers', w: 970, h: 440, svg: s4after, parts: {
          proc: ['OrderProcessor (subject)', 'Holds the listeners it was given and publishes to each. It never names a concrete listener.'],
          ilistener: ['IOrderListener', 'The Observer interface. One method, one event type.'],
          event: ['OrderPlaced', 'An immutable record with everything a listener needs. Listeners never call back into the till.'],
          subs: ['Concrete listeners', 'Each one does one job and filters what it needs (food only, email present...).'],
          gw: ['IEmailGateway', 'The email listener depends on a gateway abstraction so tests do not send email.'],
          order: ['Ordering and isolation', 'Record, then publish; catch per listener, log a warning, continue.'] } }],
        decisions: [
          ['Synchronous or asynchronous notification?', '<p>Synchronous, for now: simple and deterministic in tests. A slow email server would slow the till, though. The production answer is to queue events (sprint 3 of the e-shop project goes there with an outbox). Name the trade-off in your PR.</p>'],
          ['Should the till retry a failed listener?', '<p>No. Retrying is the listener\u2019s own business (email can queue and retry). The till\u2019s job is to not be taken down by it.</p>'],
          ['Catching Exception: isn\u2019t that bad practice?', '<p>Swallowing exceptions <em>silently</em> is bad. Catching at a <b>boundary</b>, logging, and continuing is the right thing at the edge between the till and plug-in code it does not control.</p>']
        ],
        hints: [
          '<p>Write the record and the interface first. Then add an optional <code>IEnumerable&lt;IOrderListener&gt;? listeners = null</code> constructor parameter so all old tests still compile.</p>',
          '<p>The order number is just <code>++_lastNumber</code> in the processor. It is per till, which the spec expects.</p>',
          '<p>Make the warning text exactly <code>WARN: {listener.GetType().Name} failed for order #{n}: {ex.Message}</code>.</p>'
        ]
      },
      refactor: {
        intro: '<p>Here the old behavior (static log entries) is deliberately removed. Make sure no test in <code>Cafe.Tests</code> depended on it first.</p>',
        steps: [
          'Add <code>OrderPlaced</code> and <code>IOrderListener</code>; add the optional listeners parameter and a <code>Publish</code> method that loops without try/catch.',
          'Write <code>KitchenScreen</code> and move the kitchen line out of the till. Spec kitchen tests green.',
          'Write <code>EmailReceipts</code> with an <code>IEmailGateway</code>; delete the email line and the static <code>Log</code>.',
          'Add <code>LoyaltyProgram</code> and <code>CustomerDisplay</code>.',
          'Wrap each listener call in try/catch and write the warning to the order log. The failing-listener test goes green.'
        ],
        mistakes: [
          'One try/catch around the whole loop: the first failure stops the remaining listeners.',
          'Publishing before writing the order log (the spy test catches it).',
          'Passing the mutable <code>List&lt;PricedLine&gt;</code> into the event and letting a listener sort it.',
          'A static order counter shared by all tills (and all tests).'
        ],
        first: ['Cafe/OrderProcessor.cs', 'Cafe/OrderEvents.cs']
      },
      tests: {
        intro: '<p>Look at the hand-written test doubles inside the spec: a <code>FakeEmail</code> gateway that records messages, an <code>Exploding</code> listener that always throws, and a <code>Spy</code> that records what it saw and when. The spy is how a test checks ordering (log first, then listeners).</p>',
        run: '<p>The last spec test uses reflection to check that the static field is gone. Architecture rules can be tests too; the e-shop project uses this idea a lot.</p>',
        challenge: '<p>Write <code>Listeners_are_notified_in_registration_order</code> using two spies that append to a shared list. Then ask yourself: should listeners be allowed to depend on that order? (Answer in the Reflect tab.)</p>'
      },
      reflect: {
        questions: [
          ['Should a listener ever depend on another listener running first?', '<p>No. If loyalty needs the email to have been sent, that is a workflow, not two observers, and it belongs in one place that coordinates both. Observers must be independent: that is what lets you add and remove them freely.</p>'],
          ['What did the till lose in this sprint?', '<p>Knowledge. It no longer knows the kitchen, email or loyalty exist. That is the goal of Observer: the subject depends only on an interface it owns.</p>'],
          ['What would break if the till ran in two processes?', '<p>Order numbers (each till counts from 1) and loyalty points (in memory). Real systems need shared storage and durable messages: that is the e-shop project.</p>']
        ],
        review: [
          { code: 'public event Action<OrderPlaced>? OrderPlaced;\n...\nOrderPlaced?.Invoke(e);', comment: '<p>Fine as Observer, but a throwing handler stops the multicast delegate and propagates to the till: the Saturday outage again. If you keep events, iterate <code>GetInvocationList()</code> and catch per handler.</p>' },
          { code: 'catch (Exception) { }', comment: '<p>Silent swallowing. The next email outage will go unnoticed for days. Log a warning with the listener name and the order number.</p>' }
        ],
        rubric: [
          'All tests green; the static Log is gone.',
          '<code>OrderProcessor.cs</code> mentions no concrete listener.',
          'A throwing listener produces exactly one WARN line and the receipt is still returned.',
          'I wrote the registration-order test and can explain why listeners should not rely on it.'
        ],
        next: '<p>Sprint 5: a second shop opens at the airport, with its own prices and menu. Every hard-coded choice in your code is about to be tested.</p>'
      }
    })
  }));

  /* ================= Sprint 5 ================= */
  const s5after =
    G('branch', cls('branch', 255, 20, 430, 'Branch', null, ['~+ Name : string', '~# CreateMenu() : Menu', '~# CreateDiscountRules() : IDiscountRule[]', '# ReceiptHeader : string', '+ CreateProcessor(clock, log, listeners) : OrderProcessor'], { abstract: true })) +
    G('town', cls('town', 20, 250, 270, 'TownBranch', null, ['# CreateMenu() => new Menu()', '# CreateDiscountRules() => Default'], { c: 'c-green' })) +
    G('airport', cls('airport', 305, 250, 300, 'AirportBranch', null, ['# CreateMenu()  // no tea, + bagel, \u00D71.15', '# CreateDiscountRules() => [Student]'], { c: 'c-green' })) +
    G('campus', cls('campus', 620, 250, 230, 'CampusKiosk', null, ['# CreateMenu() ...', '# CreateDiscountRules() ...'], { c: 'c-amber', stereo: 'written in a test' })) +
    G('inh', poly([[155, 250], [155, 220], [735, 220], [735, 250]], { end: 'none' }) + line(455, 250, 455, 220, { end: 'none' }) + line(470, 220, 470, 136, { end: 'tri' })) +
    G('proc', cls('proc', 300, 380, 330, 'OrderProcessor', ['- menu, calculator, header, listeners...'], ['+ Process(text, customer, email) : string']) + poly([[685, 110], [890, 110], [890, 420], [630, 420]], { dash: true, label: '\u00ABcreates\u00BB', lx: 880, ly: 400, la: 'end' })) +
    G('markup', cls('markup', 20, 380, 240, 'PriceMarkup', null, ['+ Cost => Inner.Cost \u00D7 factor'], { c: 'c-violet', stereo: 'decorator' }) + note('mnote', 20, 460, 240, 'Airport prices reuse sprint 3:\none more decorator.'));

  DPS.registerPattern(Object.assign({}, base, {
    id: 'cafe-5', kind: 'sprint', name: 'Sprint 5: A second shop',
    tagline: 'One codebase, many branches: let a factory method decide what each branch is made of.',
    sprint: S(5, 'branches', {
      difficulty: 6, hours: '4\u20136 hours', practices: ['factory-method', 'template-method', 'ocp', 'decorator'],
      brief: {
        id: 'BB-160', from: 'Maria, owner',
        subject: 'We are opening at the airport!!',
        body: `<p>Big news: Brew & Byte Airport opens next month. Same till software, but:</p>
<ul><li>Prices are <b>15% higher</b> on everything, extras included, rounded to cents per item.</li>
<li><b>No happy hour</b> (we are open 24 hours) and no Tuesday deal. Students keep their 10%.</li>
<li><b>No tea</b>, but we sell <b>bagels</b> (2.80 before the markup; gluten and sesame).</li>
<li>Receipts say \u201CBrew & Byte - Airport\u201D. The town shop\u2019s receipts stay exactly as they are.</li></ul>
<p>The university asked about a kiosk on campus too. Please make that easy.</p>`,
        acceptance: [
          'Airport unit prices are 15% higher, applied to the whole decorated product and rounded per item.',
          'The airport has no happy hour; students still get 10%.',
          'Each branch has its own menu: tea is unknown at the airport, bagel unknown in town.',
          'Receipts name the branch, except the original town shop.',
          'The town branch produces exactly the same receipts as the old till.',
          'Listeners work the same in every branch.',
          'A new branch is one new subclass (the spec writes a campus kiosk inside the test project).'
        ],
        constraints: [
          'No <code>if (branch == ...)</code> or <code>switch</code> on branch names anywhere.',
          'All 49 earlier tests stay green.'
        ]
      },
      diagnose: {
        file: 'Cafe/OrderProcessor.cs',
        intro: '<p>List every decision that differs between the two shops (menu items, price level, discount rules, receipt header). Then find where each one is made in the current code. If the answer is \u201Chard-coded inside a constructor or a static field\u201D, that is the seam to open.</p>',
        smells: [
          { t: 'The processor creates its own collaborators', find: ['private readonly Menu _menu = new();', 'private readonly PriceCalculator _calculator = new();'], html: '<p>Menu and calculator are created with <code>new</code> inside the processor, so the processor decides which menu and which rules exist. A branch cannot change them without editing the till.</p>' },
          { t: 'The menu is a static dictionary', find: ['public PricedLine Price', 'IProduct Build'], html: '<p>(In Menu.cs.) The items are a <code>static readonly</code> dictionary: one menu for the whole process. Two shops in one process, as in the tests, are impossible.</p>' },
          { t: 'The header is a literal', find: ['ReceiptFormatter.Format(bill)'], html: '<p>The formatter prints \u201CBrew & Byte\u201D. The airport needs a different header; the town must not change.</p>' }
        ],
        questions: [
          ['Factory Method, Abstract Factory, or just a configuration object?', '<p>A configuration record (menu, rules, header) passed to the processor would also work, and is a fine answer. Factory Method adds one thing: the <em>recipe</em> for assembling a till lives in the base class (<code>CreateProcessor</code>), and subclasses fill in only the parts that vary. When the assembly has steps and defaults (like <code>ReceiptHeader</code>), the subclass hooks keep each branch tiny.</p>'],
          ['Why is CreateProcessor not virtual?', '<p>It is the template: every branch must assemble its till the same way (same listeners, same order of steps). Only the factory methods are hooks. That is the Template Method pattern and Factory Method working together.</p>'],
          ['How does the 15% markup reuse sprint 3?', '<p>It is one more decorator, <code>PriceMarkup</code>, wrapped around each finished product by the airport\u2019s menu. Nothing in pricing, discounts or receipts changes.</p>']
        ]
      },
      design: {
        intro: '<p><code>Branch</code> owns the recipe for building a configured till. Its subclasses override small factory methods for the parts that differ. The processor receives menu, calculator and header from outside and no longer knows that branches exist.</p>',
        figures: [{ title: 'Branches as creators', w: 910, h: 520, svg: s5after, parts: {
          branch: ['Branch (creator)', 'Abstract factory methods for the menu and the rules, a virtual hook for the header, and the fixed recipe CreateProcessor.'],
          town: ['TownBranch', 'The original shop: standard menu, default rules, unchanged header.'],
          airport: ['AirportBranch', 'Filters out tea, adds bagels, applies a 1.15 markup and only the student rule.'],
          campus: ['CampusKiosk', 'The spec writes this branch inside the test project. If that compiles and passes, the design is open for extension.'],
          proc: ['OrderProcessor (product)', 'Created by the branch. Receives menu, calculator and header; contains no branch logic.'],
          markup: ['PriceMarkup', 'A decorator from sprint 3\u2019s toolbox: Cost = inner cost \u00D7 factor, rounded.'] } }],
        decisions: [
          ['Why keep new OrderProcessor(clock, log) working?', '<p>Fifty tests and the production UI use it. Optional parameters with defaults (standard menu, default rules, original header) keep the old door open. The spec test <code>The_town_branch_behaves_exactly_like_the_old_till</code> proves the two doors lead to the same room.</p>'],
          ['Markup per item or on the total?', '<p>The ticket says per item, rounded. On the total, a receipt\u2019s lines would not add up to its subtotal, which accountants hate. Ask when a ticket does not say.</p>'],
          ['Where should the branch be chosen?', '<p>Once, at startup: <code>Branch branch = config["Branch"] == "Airport" ? new AirportBranch() : new TownBranch();</code>. That single conditional at the composition root is fine; the rule is no branching <em>inside</em> the domain.</p>']
        ],
        hints: [
          '<p>Make the menu an instance with a constructor taking the item dictionary and a markup; expose <code>Menu.StandardItems</code>. Keep <code>new Menu()</code> as the standard menu.</p>',
          '<p>Give <code>OrderProcessor</code> optional parameters: <code>Menu? menu = null, PriceCalculator? calculator = null, string header = "Brew &amp; Byte"</code>.</p>',
          '<p>Airport menu: <code>Menu.StandardItems.Where(kv => kv.Key != "tea").ToDictionary(...)</code>, then add bagel, then <code>new Menu(items, markup: 1.15m)</code>.</p>'
        ]
      },
      refactor: {
        intro: '<p>Open the seams first (injection), then add the branches. The first half changes no behavior at all.</p>',
        steps: [
          'Turn the static items dictionary into an instance field; add <code>Menu(items, markup)</code> and keep <code>new Menu()</code>.',
          'Add <code>PriceMarkup</code> and apply it in <code>Build</code> when the markup is not 1.',
          'Let <code>ReceiptFormatter.Format</code> take a header with the old default.',
          'Add the optional menu, calculator and header parameters to <code>OrderProcessor</code>. All old tests green.',
          'Add the abstract <code>Branch</code> with <code>CreateProcessor</code>; add <code>TownBranch</code>. The \u201Csame as old till\u201D test goes green.',
          'Add <code>AirportBranch</code>. The remaining spec tests go green.'
        ],
        mistakes: [
          'A <code>BranchType</code> enum passed to the processor, with switches inside. That is the god class growing back.',
          'Applying the markup in the calculator: discounts would then be computed on non-airport prices.',
          'Making the menu dictionary mutable and letting the airport remove tea from it: the town loses tea too (same static object).',
          'Copying the whole standard menu into the airport class instead of filtering it: two lists to keep in sync.'
        ],
        first: ['Cafe/Branch.cs', 'Cafe/Menu.cs', 'Cafe/OrderProcessor.cs']
      },
      tests: {
        intro: '<p>The spec checks real receipts per branch, the equivalence of the town branch with the old till, and extensibility: <code>CampusKiosk</code> is defined inside the test project, which only works if <code>CreateMenu</code> and <code>CreateDiscountRules</code> are protected hooks a subclass outside the assembly can override.</p>',
        run: '<p>This is the last sprint: when it is green, <code>Cafe.Tests</code> + <code>Cafe.Spec</code> are 58 tests guarding five sprints of change.</p>',
        challenge: '<p>Add a <code>NightOwlBranch</code> test: open 22:00\u201306:00, happy hour all night (a new rule <code>NightHappyHourRule</code>), standard menu. Count the files you had to touch. The answer should be zero in <code>Cafe</code>.</p>'
      },
      reflect: {
        questions: [
          ['Look back at the god class. Which sprint made the biggest difference?', '<p>Usually sprint 1. Everything after it was possible because the code could be tested and the responsibilities had homes. Patterns were the tools; testability and SRP were the foundation.</p>'],
          ['Which patterns cooperate in the final design?', '<p>Strategy (discount rules), Decorator (extras and markup), Observer (listeners), Factory Method + Template Method (branches), all held together by Dependency Inversion. The GoF section\u2019s \u201CPatterns in combination\u201D pages show the same idea at a smaller scale.</p>'],
          ['What would you not have built if the café never opened a second shop?', '<p>The <code>Branch</code> hierarchy. Before BB-160, a single configured processor was enough. Patterns should arrive with the change that needs them, not before (YAGNI).</p>']
        ],
        review: [
          { code: 'public class AirportBranch : Branch\n{\n    public override OrderProcessor CreateProcessor(...)\n    {\n        var p = base.CreateProcessor(...);\n        // tweak p...', comment: '<p>Overriding the recipe instead of the ingredients. The base class can no longer guarantee how tills are built. Keep <code>CreateProcessor</code> non-virtual and override the factory methods.</p>' },
          { code: 'decimal price = product.Cost;\nif (_branch is AirportBranch) price *= 1.15m;', comment: '<p>Type checks on the branch inside pricing: every new branch edits this line. Let the branch\u2019s menu produce already-marked-up products.</p>' }
        ],
        rubric: [
          'All 58 tests green.',
          'No branch name appears in a conditional anywhere in Cafe.',
          'The campus kiosk and my night-owl branch needed no change in Cafe.',
          'I can name each pattern in the final design and the ticket that justified it.'
        ],
        next: '<p>Project complete. Project 2, the document editor, starts at intermediate level: less scaffolding, trees instead of lists, and undo.</p>'
      }
    })
  }));
})();
