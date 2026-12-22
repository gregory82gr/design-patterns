/* Practice steps: Calling a model. The format is described in js/practice.js. */
DPS.practice['ai-calling'] = [
  {
    kind: 'sort', title: 'Who is speaking?',
    task: 'Every message has a role: <b>system</b> gives the rules, <b>user</b> asks, <b>assistant</b> is the model.',
    groups: [['sys', 'system'], ['user', 'user'], ['ai', 'assistant']],
    items: [
      ['“You help the customers of a bakery. Be brief.”', 'sys', 'These are rules from the developer.'],
      ['“Do you have bread without gluten?”', 'user', 'A customer is asking.'],
      ['“Yes, every Friday.”', 'ai', 'This is the answer of the model.'],
      ['“And how much is it?”', 'user', 'The customer asks again.']]
  },
  {
    kind: 'sequence', title: 'The model forgets',
    task: 'The model remembers nothing, so your app sends the <b>whole</b> conversation every time. Draw two questions and two answers.',
    lifelines: [['app', 'Your app'], ['ai', 'Model']],
    messages: [['app', 'ai', 'My name is Eva.'], ['ai', 'app', 'Hello Eva!', 'reply'], ['app', 'ai', 'all of it + What is my name?'], ['ai', 'app', 'Your name is Eva.', 'reply']]
  },
  {
    kind: 'gaps', bank: ['Remove', 'system'],
    task: 'The memory is a list in your code. Save the question <b>and</b> the answer.',
    code: `
public record Message(string Role, string Text);

public class Conversation(Func<List<Message>, string> model)
{
    private readonly List<Message> _history = [];

    public string Ask(string question)
    {
        _history.Add(new Message("user", question));
        string answer = model([[_history]]);
        _history.[[Add]](new Message("[[assistant]]", answer));
        return answer;
    }
}`,
    hints: ['send all of it, not only the last question.', 'the answer goes into the list, too.', 'which role does the model have?']
  }
];
