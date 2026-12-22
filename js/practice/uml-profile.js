/* Practice steps: Profile Diagram. The format is described in js/practice.js. */
DPS.practice['uml-profile'] = [
  {
    kind: 'draw', title: 'Make two new labels',
    task: 'A team wants two labels of its own for classes: <b>Screen</b>, for what the user sees, and <b>Job</b>, for work that runs at night. In UML such a label is a <b>stereotype</b>, and it extends <b>Class</b>. The arrow for \u201Cextends\u201D has a <b>filled</b> triangle. Draw it twice.',
    palette: [['ext', 'extends', 'extension'], ['inherit', 'inherits from', 'inherit']],
    uml: { width: 620, height: 210, frames: [{ x: 10, y: 8, w: 600, h: 194, label: '\u00ABprofile\u00BB OfficeApp' }],
      nodes: [{ id: 'screen', x: 50, y: 40, w: 170, title: 'Screen', stereo: 'stereotype' }, { id: 'job', x: 50, y: 135, w: 170, title: 'Job', stereo: 'stereotype' }, { id: 'cls', x: 400, y: 88, w: 170, title: 'Class', stereo: 'metaclass' }],
      edges: [{ id: 'a', from: 'screen', to: 'cls', type: 'extension', pick: 'ext', hint: 'The hollow triangle is for a class and its base class. Here you need the filled one.' }, { id: 'b', from: 'job', to: 'cls', type: 'extension', pick: 'ext', hint: 'The hollow triangle is for a class and its base class. Here you need the filled one.' }] },
    missing: ['a', 'b'],
    why: { a: 'Now every class can carry the label \u00ABScreen\u00BB.', b: '\u00ABmetaclass\u00BB marks something that UML already has, such as Class.' }
  },
  {
    kind: 'gaps', title: 'Use a label', notation: true,
    task: 'Mark the class <code>NightlyBackup</code> as a <b>Job</b>. Our jobs also have a value called <code>hour</code>, the hour they start. This one starts at 2.',
    code: `
\u00AB[[Job]]\u00BB
[[NightlyBackup]]
-----------------
{[[hour]] = [[2]]}`,
    bank: ['Screen', 'Class', '24'],
    hints: ['which of the two labels is for work that runs at night?', 'under the label comes the name of the class.', 'what is the value called?', 'at what time does it start?'],
    after: 'A label goes in \u00AB \u00BB and its values go in { }. Such a value is called a tagged value.'
  },
  {
    kind: 'gaps', title: 'The same label in C#',
    task: 'In C#, an <b>attribute</b> does the work of a stereotype: you define it once, then you put it above a class.',
    code: `
// the profile: a new label for classes
[AttributeUsage(AttributeTargets.[[Class]])]
public sealed class JobAttribute : [[Attribute]]
{
    public int [[Hour]] { get; set; }
}

// the model: a class that carries the label
[Job(Hour = [[2]])]
public class NightlyBackup
{
    public string Run() => "All files are copied";
}`,
    bank: ['Method', 'Screen', '24'],
    hints: ['what did the stereotype extend in your drawing?', 'every C# attribute has the same base class.', 'the value from the previous step, with a capital letter as C# likes it.', 'at what time does the backup start?'],
    after: 'You have used such labels before: [Fact] marks a test and [Obsolete] marks old code.'
  }
];
