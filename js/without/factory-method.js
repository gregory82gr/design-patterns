DPS.patterns['factory-method'].without = {
  title: 'Without the pattern',
  intro: `<p>Without Factory Method, the workflow decides the concrete class itself, usually with <code>new</code> inside an <code>if/else</code> on a channel name. (The other common shortcut, copying the whole service once per channel, has the same problems plus duplication.) Try the change requests.</p>`,
  naive: {
    label: 'new inside if/else',
    code: `
public sealed class NotificationService // @svc
{
    public void Notify(string channel, string to, string message) // @notify
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(message); // @shared
        if (channel == "email") // @if
        {
            var email = new EmailNotification(); // @new-email
            email.Deliver(to, message.Trim()); // @new-email
        }
        else if (channel == "sms") // @if
        {
            var sms = new SmsNotification(); // @new-sms
            sms.Deliver(to, message.Trim()); // @new-sms
        }
        else // @else
        {
            throw new NotSupportedException(channel); // @else
        }
    }
}

// Caller
service.Notify("email", "maria", "Your order has shipped"); // @caller`
  },
  pattern: {
    label: 'With Factory Method',
    code: `
public abstract class NotificationService // @svc
{
    protected abstract INotification CreateNotification(); // @factory

    public void Notify(string to, string message) // @notify
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(message); // @shared
        INotification n = CreateNotification(); // @call
        n.Deliver(to, message.Trim()); // @deliver
    }
}

public sealed class EmailService : NotificationService // @email
{
    protected override INotification CreateNotification() => new EmailNotification(); // @email
}
public sealed class SmsService : NotificationService // @sms
{
    protected override INotification CreateNotification() => new SmsNotification(); // @sms
}

// Caller
NotificationService service = new EmailService(); // @caller
service.Notify("maria", "Your order has shipped"); // @caller`
  },
  scenarios: [
    {
      label: 'Add push notifications',
      text: 'The mobile app needs push notifications.',
      naive: { lines: ['if', 'else', 'svc'], verdict: 'warn', result: 'Another <code>else if</code> in a tested workflow, and <code>NotificationService</code> now depends on three concrete classes. It will depend on every channel you ever add.', metrics: { 'workflow edited': 'yes', 'concrete dependencies': 3 } },
      pattern: { lines: [], verdict: 'ok', result: 'A product and a creator: two small new classes. The workflow is not touched and depends only on <code>INotification</code>.', added: `public sealed class PushNotification : INotification
{
    public void Deliver(string to, string message) => Push.Send(to, message);
}
public sealed class PushService : NotificationService
{
    protected override INotification CreateNotification() => new PushNotification();
}`, metrics: { 'workflow edited': 'no', 'new classes': 2 } }
    },
    {
      label: 'Add retries to the shared workflow',
      text: 'Delivery sometimes fails; every channel should retry 3 times.',
      naive: { lines: ['new-email', 'new-sms'], verdict: 'warn', result: 'The retry must wrap each branch separately (or the branches must be restructured). With the copy-paste variant you edit every service and hope they stay consistent.', metrics: { 'places edited': 2 } },
      pattern: { lines: ['deliver'], verdict: 'ok', result: 'Wrap one line in the base class. Every channel, present and future, gets retries.', metrics: { 'places edited': 1 } }
    },
    {
      label: 'Test the workflow without sending e-mails',
      text: 'You want to test validation and trimming without contacting a real mail server.',
      naive: { lines: ['new-email'], verdict: 'err', result: '<code>new EmailNotification()</code> is hard-wired inside the method. There is no seam to substitute a fake: the test sends a real e-mail or is not written.', metrics: { 'test seams': 0 } },
      pattern: { lines: ['factory'], verdict: 'ok', result: 'The factory method <em>is</em> the seam: a test subclass returns a fake.', added: `sealed class TestService(FakeNotification fake) : NotificationService
{
    protected override INotification CreateNotification() => fake;
}`, metrics: { 'test seams': 1 } }
    },
    {
      label: 'A caller mistypes the channel: "e-mail"',
      text: 'A new developer writes <code>Notify("e-mail", ...)</code>.',
      naive: { lines: ['caller', 'else'], verdict: 'err', result: 'Compiles fine, fails in production with <code>NotSupportedException</code>. The channel is a <em>stringly-typed</em> type code.', metrics: { 'caught at': 'runtime' } },
      pattern: { lines: ['caller'], verdict: 'ok', result: 'The channel is a <em>type</em> (<code>EmailService</code>). A typo is a compile error.', metrics: { 'caught at': 'compile time' } }
    }
  ],
  smells: [
    ['"new is glue"', 'A <code>new ConcreteClass()</code> inside business logic glues the logic to that class forever.'],
    ['Conditional complexity / type codes', '<code>if (channel == "email")</code> is a switch on a string type code.'],
    ['Missing test seam', 'Nothing can be substituted, so the logic can only be tested end to end.']
  ],
  solid: [
    ['dip', 'restored', 'Without it, the high-level workflow instantiates low-level classes. With it, the workflow depends only on <code>INotification</code> and leaves creation to subclasses.'],
    ['ocp', 'restored', 'New channels are new classes; the workflow is closed for modification.'],
    ['srp', 'restored', 'Choosing the channel and running the workflow are separated: subclasses choose, the base class runs.'],
    ['lsp', 'supports', 'Every product must honor <code>INotification.Deliver</code>, and every creator must return a valid product: the base workflow relies on both.']
  ],
  takeaway: '<p>Every <code>new</code> is a decision about a concrete class. Factory Method moves that decision to the one place that should make it, and leaves the rest of the workflow free of it.</p>'
};
