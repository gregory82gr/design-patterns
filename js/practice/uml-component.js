/* Practice steps: Component Diagram. The format is described in js/practice.js. */
DPS.practice['uml-component'] = [
  {
    kind: 'draw', title: 'Plug the components together',
    task: 'The circles are interfaces. <b>WeatherService</b> offers <b>IForecast</b>, and <b>MapService</b> offers <b>IMaps</b>. <b>TravelApp</b> needs both. Draw the four connections. Always start from the component.',
    palette: [['ball', 'offers', 'ball'], ['socket', 'needs', 'socket']],
    uml: { width: 660, height: 250,
      nodes: [{ id: 'app', x: 20, y: 30, w: 170, h: 190, shape: 'component', title: 'TravelApp' }, { id: 'forecast', x: 314, y: 54, w: 32, h: 32, shape: 'ball', title: 'IForecast' }, { id: 'maps', x: 314, y: 174, w: 32, h: 32, shape: 'ball', title: 'IMaps' },
        { id: 'weather', x: 470, y: 35, w: 175, h: 70, shape: 'component', title: 'WeatherService' }, { id: 'map', x: 470, y: 155, w: 175, h: 70, shape: 'component', title: 'MapService' }],
      edges: [{ id: 'a', from: 'weather', to: 'forecast', type: 'ball', pick: 'ball', hint: 'Does the weather service give this interface, or ask for it?' }, { id: 'b', from: 'map', to: 'maps', type: 'ball', pick: 'ball', hint: 'Does the map service give this interface, or ask for it?' },
        { id: 'c', from: 'app', to: 'forecast', type: 'socket', pick: 'socket', via: [[250, 70]], hint: 'Does the app give this interface, or ask for it?' }, { id: 'd', from: 'app', to: 'maps', type: 'socket', pick: 'socket', via: [[250, 190]], hint: 'Does the app give this interface, or ask for it?' }] },
    missing: ['a', 'b', 'c', 'd'],
    why: { a: 'Whoever offers the interface gets the ball.', b: 'Another ball: MapService offers IMaps.', c: 'Whoever needs the interface gets the half circle, called the socket.', d: 'TravelApp knows two interfaces and no other component.' }
  },
  {
    kind: 'sort', title: 'Ball or socket?',
    task: 'A <b>ball</b> means \u201CI offer this\u201D. A <b>socket</b> means \u201CI need this\u201D. What does each component get?',
    groups: [['ball', 'ball'], ['socket', 'socket']],
    items: [
      ['A printer driver lets others print.', 'ball', 'Printing is what it offers.'],
      ['A shop has to charge a card.', 'socket', 'The shop can\u2019t do this itself, so it asks someone else.'],
      ['A login component checks passwords for the others.', 'ball', 'The others come to it for this.'],
      ['A newsletter needs something that sends e-mail.', 'socket', 'The word \u201Cneeds\u201D gives it away.']]
  },
  {
    kind: 'gaps', title: 'Ball and socket in C#',
    task: 'To offer an interface, a class implements it. To need one, a class asks for it in its constructor.',
    code: `
public interface IForecast { string For(string city); }

// WeatherService: the ball
public class WeatherService : [[IForecast]]
{
    public string For(string city) => $"Sunny in {city}";
}

// TravelApp: the socket
public class TravelApp([[IForecast]] forecast)
{
    public string Plan(string city) => $"Pack for: {forecast.[[For]](city)}";
}

public static class Program
{
    // the ball goes into the socket
    public static TravelApp Start() => new TravelApp(new [[WeatherService]]());
}`,
    bank: ['MapService', 'Plan', 'string'],
    hints: ['which interface does the weather service offer?', 'the app asks for the interface, not for the class behind it.', 'which method does the interface have?', 'which class offers the forecast?'],
    after: 'Only the last line knows both sides. Change it, and another weather service is plugged in.'
  }
];
