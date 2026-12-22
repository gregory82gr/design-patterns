/* Practice steps: Function calling. The format is described in js/practice.js. */
DPS.practice['ai-function-calling'] = [
  {
    kind: 'sequence', title: 'Who does the work?',
    task: 'The model can’t look out of the window. It <b>asks</b>, and your app does the work. Draw the conversation.',
    lifelines: [['app', 'Your app'], ['ai', 'Model'], ['w', 'Weather service']],
    messages: [['app', 'ai', 'Do I need an umbrella?'], ['ai', 'app', 'please call GetWeather', 'reply'], ['app', 'w', 'GetWeather()'], ['w', 'app', 'rain', 'reply'], ['app', 'ai', 'the result is: rain'], ['ai', 'app', 'Yes, take one.', 'reply']],
    hint: 'The model never talks to the weather service.'
  },
  {
    kind: 'gaps', bank: ['model', 'true'],
    task: 'The model asks for a function by name. Your code decides what may run.',
    code: `
public class Tools
{
    public string Run([[string]] name)
    {
        return name switch
        {
            "GetWeather" => "rain",
            "GetTime"    => "10:30",
            _            => "[[not allowed]]"   // anything else
        };
    }
}`,
    hints: ['a name is text.', 'what do we say to a function that is not on our list?'],
    after: 'The model can ask for anything. Only what is on your list happens.'
  }
];
