DPS.registerPattern({
  id: 'srp',
  kind: 'principle',
  name: 'Single Responsibility Principle',
  short: 'SRP',
  section: 'solid',
  category: 'Principle',
  tagline: 'Gather together what changes for the same reason; separate what changes for different reasons.',
  learn: {
    intro: {
      text: `<p>The Single Responsibility Principle is about <strong>cohesion</strong>: how strongly the parts of a module belong together. Robert C. Martin first phrased it as <q>A class should have only one reason to change.</q> In <em>Clean Architecture</em> (2017) he sharpened it: <q>A module should be responsible to one, and only one, actor.</q></p>
<p>An <strong>actor</strong> is a group of people who want the software to change in the same way: accounting, HR, the operations team, the database administrators. If two actors depend on the same class, a change requested by one of them can silently break the other. SRP is therefore less about "doing one thing" and more about <em>who</em> causes the code to change.</p>`,
      idea: 'A reason to change is a person or group. If two different groups can ask you to change the same class, it has two responsibilities.',
      how: ['List the actors (stakeholders) who could request changes to the class.', 'Group the methods by the actor they serve.', 'Move each group into its own class; share data through simple data structures, not shared logic.', 'If callers need one entry point, put a thin Facade in front of the separated classes.'],
      principles: ['Cohesion', 'Separation of concerns', 'Conway\u2019s law']
    },
    history: `<p>SRP is the youngest name for one of the oldest ideas in software design. In the late 1960s and 1970s Larry Constantine and Edward Yourdon described <strong>cohesion</strong> and <strong>coupling</strong> as the two forces of modular design (<em>Structured Design</em>, 1979). David Parnas showed in 1972 that modules should hide <em>design decisions likely to change</em> (<em>On the Criteria To Be Used in Decomposing Systems into Modules</em>). Tom DeMarco and Meilir Page-Jones carried cohesion into structured analysis. Robert C. Martin named the principle around 2000 and refined it in 2017 around the notion of actors.</p>`,
    smells: [
      ['Divergent change', 'One class is edited for many unrelated reasons: tax rules on Monday, database schema on Tuesday, report layout on Wednesday.'],
      ['God class / large class', 'Hundreds of lines, many fields used by only some methods, a name ending in <code>Manager</code>, <code>Service</code> or <code>Helper</code> that explains nothing.'],
      ['Merge conflicts in one file', 'Two teams working on unrelated features keep colliding in the same file. The file serves two actors.'],
      ['Shared private helpers', 'Two public methods for different actors reuse the same private method. Changing it for one actor changes it for both.']
    ],
    misconceptions: [
      '<strong>"A class should do only one thing."</strong> That is a guideline for <em>functions</em>. A class may have many methods if they all serve the same actor.',
      '<strong>"More, smaller classes are always better."</strong> Splitting along the wrong seams creates <em>shotgun surgery</em>: one change now touches five tiny classes. Split along reasons to change, not along lines of code.',
      '<strong>"SRP means one method per interface."</strong> That is closer to ISP, and even there the goal is client-shaped interfaces, not the smallest possible ones.'
    ],
    dotnet: [
      'ASP.NET Core separates the concerns of a request: controllers (HTTP), application services (use cases), repositories (persistence), validators (FluentValidation), mappers.',
      'Vertical Slice architecture applies SRP at feature level: each slice changes only when its feature changes.',
      '<code>partial</code> classes do <em>not</em> fix an SRP violation: the responsibilities are still one type, just in two files.'
    ],
    relatedPatterns: [
      ['decorator', 'Pulls cross-cutting concerns (logging, caching, retries) out of a class into separate wrappers.'],
      ['strategy', 'Moves each algorithm into its own class, so pricing rules change independently.'],
      ['facade', 'Gives one entry point after a class has been split by actor.'],
      ['observer', 'The subject stops being responsible for what every listener does.']
    ]
  },
  without: {
    title: 'Violation vs fix',
    intro: `<p>This is the example Robert C. Martin uses in <em>Clean Architecture</em>. An <code>Employee</code> class serves three actors: <strong>accounting</strong> (the CFO) needs <code>CalculatePay</code>, <strong>HR</strong> (the COO) needs <code>ReportHours</code>, and the <strong>database administrators</strong> (the CTO) care about <code>Save</code>. Both pay and the hours report use a shared helper, <code>RegularHours</code>. Click a change request to see what happens.</p>`,
    naive: {
      label: 'One class, three actors',
      code: `
public sealed class Employee(int id, string name, decimal hourlyRate, // @class
                             IReadOnlyList<TimeEntry> entries)
{
    // Accounting (CFO)
    public decimal CalculatePay() // @pay
        => RegularHours() * hourlyRate + OvertimeHours() * hourlyRate * 1.5m; // @pay

    // Human resources (COO)
    public string ReportHours() // @report
        => $"{name}: {RegularHours()} regular hours"; // @report

    // Database administrators (CTO)
    public void Save(SqlConnection db) // @save
    {
        db.Execute("UPDATE Employees SET Name = @name WHERE Id = @id", // @save
                   new { id, name }); // @save
    }

    // Shared helper: used by BOTH accounting and HR
    private decimal RegularHours() // @shared
        => entries.Sum(e => Math.Min(e.Hours, 8m)); // @shared

    private decimal OvertimeHours()
        => entries.Sum(e => Math.Max(e.Hours - 8m, 0m));
}`
    },
    pattern: {
      label: 'One class per actor',
      code: `
// Plain data, no behavior
public sealed record EmployeeData(int Id, string Name, decimal HourlyRate, // @data
                                  IReadOnlyList<TimeEntry> Entries); // @data

// Accounting
public sealed class PayCalculator // @pay
{
    public decimal CalculatePay(EmployeeData e) // @pay
        => RegularHours(e) * e.HourlyRate + OvertimeHours(e) * e.HourlyRate * 1.5m; // @pay
    private static decimal RegularHours(EmployeeData e) => e.Entries.Sum(x => Math.Min(x.Hours, 8m)); // @pay-rule
    private static decimal OvertimeHours(EmployeeData e) => e.Entries.Sum(x => Math.Max(x.Hours - 8m, 0m));
}

// Human resources
public sealed class HourReporter // @report
{
    public string ReportHours(EmployeeData e) // @report
        => $"{e.Name}: {e.Entries.Sum(x => Math.Min(x.Hours, 8m))} regular hours"; // @report-rule
}

// Database administrators
public sealed class EmployeeRepository(IDbConnection db) // @save
{
    public Task SaveAsync(EmployeeData e) => // @save
        db.ExecuteAsync("UPDATE Employees SET Name = @Name WHERE Id = @Id", e); // @save
}`
    },
    scenarios: [
      {
        label: 'Accounting: "overtime starts after 7.5 hours"',
        text: 'The CFO\u2019s team changes the overtime threshold. A developer edits <code>RegularHours()</code>, runs the payroll tests, and they pass. Nobody tells HR.',
        naive: { lines: ['shared', 'pay'], verdict: 'err', result: '<b>Silent bug.</b> <code>ReportHours()</code> also calls <code>RegularHours()</code>, so the HR report now shows different hours too. HR never asked for this change and no payroll test catches it.', metrics: { 'class edited': 1, 'actors affected': 2 } },
        pattern: { lines: ['pay-rule'], verdict: 'ok', result: 'Only <code>PayCalculator</code> changes. <code>HourReporter</code> has its own rule and is untouched. Duplication here is <em>accidental</em>: the two rules look alike today but belong to different actors.', metrics: { 'class edited': 1, 'actors affected': 1 } }
      },
      {
        label: 'DBAs: move from SQL Server to PostgreSQL',
        text: 'The database team migrates the storage. The SQL and the connection type change.',
        naive: { lines: ['save', 'class'], verdict: 'warn', result: 'The class that holds the <em>pay rules</em> is edited and recompiled for a database change. Payroll must be re-tested and re-deployed for a reason that has nothing to do with payroll.', metrics: { 'class edited': 1, 'actors affected': 3 } },
        pattern: { lines: ['save'], verdict: 'ok', result: 'Only <code>EmployeeRepository</code> changes. Pay and reporting code are not even recompiled if they live in another project.', metrics: { 'class edited': 1, 'actors affected': 1 } }
      },
      {
        label: 'Two teams change pay and the report in the same sprint',
        text: 'Accounting adds a bonus to pay; HR adds overtime to the report. Two developers work in parallel.',
        naive: { lines: ['pay', 'report'], verdict: 'err', result: '<b>Merge conflict</b> in <code>Employee.cs</code>, and a real risk that one change overwrites the other. Two actors, one file.', metrics: { 'files with conflicts': 1 } },
        pattern: { lines: ['pay', 'report'], verdict: 'ok', result: 'Two different files: <code>PayCalculator.cs</code> and <code>HourReporter.cs</code>. No conflict, independent reviews and releases.', metrics: { 'files with conflicts': 0 } }
      }
    ],
    smellsTitle: 'What to notice',
    smells: [
      ['Accidental duplication', 'The fix duplicates the "regular hours" formula. That is intentional: it is the same <em>code</em> today, but it belongs to two different <em>actors</em> who will want to change it at different times. DRY is about knowledge, not about lines that happen to look alike.'],
      ['Data vs behavior', 'The fix separates the data (<code>EmployeeData</code>) from the behaviors that serve each actor. If callers want one object to talk to, add a Facade that delegates to the three classes.']
    ],
    takeaway: '<p>SRP violations rarely fail loudly. They fail as <strong>surprises</strong>: a change for one group of users breaks something for another. Ask "who will ask me to change this?" before asking "what does this do?"</p>'
  },
  quiz: [
    { q: 'In Martin\u2019s refined definition, what is a "reason to change"?', options: ['A public method of the class that callers use', 'An actor: people who want the same kind of change', 'A bug that must be fixed in that class', 'A file that must be edited for a feature'], answer: 1, explain: 'SRP: a module should be responsible to one, and only one, actor.' },
    { q: 'Why is the shared RegularHours() helper dangerous in the naive Employee class?', options: ['It is slow for large reports', 'An accounting change silently changes HR\'s report', 'It is private, so it cannot be unit tested', 'It duplicates code that also lives in the HR class'], answer: 1, explain: 'Two actors depend on the same logic, so a change for one breaks the other without warning.' },
    { q: 'Which statement about SRP is a misconception?', options: ['It is related to cohesion', 'A class must have exactly one method', 'Different actors should be served by different modules', 'It reduces merge conflicts'], answer: 1, explain: '"Do one thing" applies to functions. A class can have many methods that serve one actor.' },
    { q: 'Which smell most directly signals an SRP violation?', options: ['Divergent change: one class, many reasons', 'Long parameter list', 'Shotgun surgery across many classes', 'Deep nesting'], answer: 0, explain: 'Divergent change is the textbook symptom of several responsibilities in one class.' },
    { q: 'A class calculates prices and also writes log files. What is the SRP-friendly step?', options: ['Make the logging methods private', 'Move the logging into a class of its own', 'Split the class into two partial files', 'Rename the class to PriceAndLogManager'], answer: 1, explain: 'Pricing rules and logging change for different people. In the Gang of Four section you will meet Decorator, a neat way to add logging from outside.' }
  ]
});
