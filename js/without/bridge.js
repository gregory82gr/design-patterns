DPS.patterns.bridge.without = {
  title: 'Without the pattern',
  intro: `<p>The natural first design uses inheritance for both dimensions at once: one subclass per (alert type, channel) pair. It looks tidy in a diagram with two of each. With three of each it is already a 3 \u00D7 3 grid of classes, and the urgent policy is copied into every urgent subclass.</p>`,
  naive: {
    label: 'One subclass per combination',
    code: `
public abstract class Alert { public abstract Task RaiseAsync(string text); } // @base

public sealed class EmailAlert : Alert { /* smtp */ } // @e1
public sealed class SmsAlert : Alert { /* sms api */ } // @s1
public sealed class TeamsAlert : Alert { /* webhook */ } // @t1

public sealed class UrgentEmailAlert : Alert { /* repeat x3 + smtp */ } // @e2
public sealed class UrgentSmsAlert : Alert { /* repeat x3 + sms api (copied) */ } // @s2
public sealed class UrgentTeamsAlert : Alert { /* repeat x3 + webhook (copied) */ } // @t2

public sealed class DigestEmailAlert : Alert { /* buffer + smtp */ } // @e3
public sealed class DigestSmsAlert : Alert { /* buffer + sms api (copied) */ } // @s3
public sealed class DigestTeamsAlert : Alert { /* buffer + webhook (copied) */ } // @t3`,
    uml: { width: 640, height: 300, nodes: [
      { id: 'base', x: 230, y: 10, w: 160, stereo: 'abstract', title: 'Alert' },
      { id: 'e1', x: 20, y: 100, w: 140, title: 'EmailAlert' },
      { id: 's1', x: 170, y: 100, w: 140, title: 'SmsAlert' },
      { id: 't1', x: 320, y: 100, w: 140, title: 'TeamsAlert' },
      { id: 'w1', x: 470, y: 100, w: 150, opt: true, title: 'WhatsAppAlert' },
      { id: 'e2', x: 20, y: 160, w: 140, title: 'UrgentEmail' },
      { id: 's2', x: 170, y: 160, w: 140, title: 'UrgentSms' },
      { id: 't2', x: 320, y: 160, w: 140, title: 'UrgentTeams' },
      { id: 'w2', x: 470, y: 160, w: 150, opt: true, title: 'UrgentWhatsApp' },
      { id: 'e3', x: 20, y: 220, w: 140, title: 'DigestEmail' },
      { id: 's3', x: 170, y: 220, w: 140, title: 'DigestSms' },
      { id: 't3', x: 320, y: 220, w: 140, title: 'DigestTeams' },
      { id: 'w3', x: 470, y: 220, w: 150, opt: true, title: 'DigestWhatsApp' }
    ], edges: [
      { id: 'i1', from: 'e1', to: 'base', type: 'inherit', via: [[90, 80], [310, 80]] },
      { id: 'i2', from: 's1', to: 'base', type: 'inherit', via: [[240, 80], [310, 80]] },
      { id: 'i3', from: 't1', to: 'base', type: 'inherit', via: [[390, 80], [310, 80]] },
      { id: 'i4', from: 'w1', to: 'base', type: 'inherit', via: [[545, 80], [310, 80]] }
    ], notes: [{ x: 20, y: 268, w: 440, text: '+ 6 more inheritance arrows to Alert (omitted)' }] }
  },
  pattern: {
    label: 'With Bridge',
    code: `
public interface IMessageSender { Task SendAsync(string to, string subject, string body); } // @iface
public sealed class EmailSender : IMessageSender { /* smtp */ } // @email
public sealed class SmsSender : IMessageSender { /* sms api */ } // @sms
public sealed class TeamsSender : IMessageSender { /* webhook */ } // @teams

public class Alert(IMessageSender sender, string to) { /* Format + Sender.SendAsync */ } // @alert
public sealed class UrgentAlert(IMessageSender s, string to) : Alert(s, to) { /* repeat x3, once */ } // @urgent
public sealed class DigestAlert(IMessageSender s, string to) : Alert(s, to) { /* buffer, once */ } // @digest

// any combination at runtime:
var a = new UrgentAlert(new SmsSender(api), "ops@shop.gr"); // @combo`,
    uml: { width: 640, height: 250, nodes: [
      { id: 'alert', x: 20, y: 20, w: 160, title: 'Alert' },
      { id: 'urgent', x: 20, y: 120, w: 160, title: 'UrgentAlert' },
      { id: 'digest', x: 20, y: 180, w: 160, title: 'DigestAlert' },
      { id: 'silent', x: 200, y: 180, w: 120, opt: true, title: 'SilentAlert' },
      { id: 'iface', x: 380, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'IMessageSender' },
      { id: 'email', x: 380, y: 120, w: 120, title: 'Email' },
      { id: 'sms', x: 510, y: 120, w: 120, title: 'Sms' },
      { id: 'teams', x: 380, y: 180, w: 120, title: 'Teams' },
      { id: 'wa', x: 510, y: 180, w: 120, opt: true, title: 'WhatsApp' }
    ], edges: [
      { id: 'b', from: 'alert', to: 'iface', type: 'aggregate', label: 'bridge' },
      { id: 'i1', from: 'urgent', to: 'alert', type: 'inherit' },
      { id: 'i2', from: 'digest', to: 'alert', type: 'inherit', via: [[10, 205], [10, 45]] },
      { id: 'i3', from: 'silent', to: 'alert', type: 'inherit', via: [[260, 45]] },
      { id: 'r1', from: 'email', to: 'iface', type: 'realize' },
      { id: 'r2', from: 'sms', to: 'iface', type: 'realize' },
      { id: 'r3', from: 'teams', to: 'iface', type: 'realize', via: [[365, 205], [365, 60]] },
      { id: 'r4', from: 'wa', to: 'iface', type: 'realize', via: [[635, 205], [635, 45]] }
    ] }
  },
  scenarios: [
    {
      label: 'Add a WhatsApp channel',
      text: 'Operations wants alerts on WhatsApp as well.',
      naive: { lines: ['base'], nodes: ['base'], show: ['w1', 'w2', 'w3'], verdict: 'err', result: 'Three new classes, one per alert type, each copying the urgent or digest logic once more.', metrics: { 'new classes': 3, 'total classes': 12 } },
      pattern: { lines: [], nodes: ['wa'], show: ['wa'], verdict: 'ok', result: 'One new <code>WhatsAppSender</code>. Every alert type can use it immediately.', added: `public sealed class WhatsAppSender(IWhatsAppApi api) : IMessageSender
{
    public Task SendAsync(string to, string subject, string body) => api.SendTextAsync(to, $"*{subject}* {body}");
}`, metrics: { 'new classes': 1, 'total classes': 7 } }
    },
    {
      label: 'Change the urgent policy (repeat 5 times)',
      text: 'Urgent alerts must be repeated five times instead of three.',
      naive: { lines: ['e2', 's2', 't2'], nodes: ['e2', 's2', 't2'], verdict: 'err', result: 'The repeat loop lives in three classes. Change all three, and hope the copies were identical.', metrics: { 'classes edited': 3 } },
      pattern: { lines: ['urgent'], nodes: ['urgent'], verdict: 'ok', result: 'Only <code>UrgentAlert</code> changes; it works the same on every channel.', metrics: { 'classes edited': 1 } }
    },
    {
      label: 'Switch channel at runtime',
      text: 'At night, urgent alerts go by SMS instead of Teams.',
      naive: { lines: ['s2', 't2'], nodes: ['s2', 't2'], verdict: 'warn', result: 'The channel is baked into the class. Switching means creating a different object of a different class, with its own state.', metrics: { 'runtime switch': 'replace the object' } },
      pattern: { lines: ['combo'], nodes: ['alert', 'iface'], verdict: 'ok', result: 'Pass a different <code>IMessageSender</code> (or let a small composite/strategy choose by time of day). The alert object is the same.', metrics: { 'runtime switch': 'swap the sender' } }
    }
  ],
  smells: [
    ['Combinatorial subclass explosion', 'Class names are combinations of two concepts (UrgentSmsAlert).'],
    ['Parallel inheritance hierarchies', 'Adding a class in one dimension forces adding classes for every value of the other.'],
    ['Duplicated policy code', 'The same high-level logic is copied into each channel variant.']
  ],
  solid: [
    ['srp', 'restored', 'Alert classes change for policy reasons; sender classes change for delivery reasons. Each class has one reason to change.'],
    ['ocp', 'restored', 'Both hierarchies are open for extension independently.'],
    ['dip', 'restored', 'High-level alerts depend on <code>IMessageSender</code>, not on SMTP or webhooks.'],
    ['lsp', 'supports', 'Any sender must be substitutable: an SMS sender that silently truncates to 160 characters should document or handle it.'],
    ['isp', 'tension', 'If one alert type needs attachments, don\u2019t widen <code>IMessageSender</code> for everyone; add a separate capability interface.']
  ],
  takeaway: '<p>Whenever class names start to look like <em>adjective + adjective + noun</em>, you are probably encoding two dimensions in one hierarchy. Bridge replaces multiplication with addition.</p>'
};
