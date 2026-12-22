/* Practice steps: Describing things with numbers. The format is described in js/practice.js. */
DPS.practice['ai-numbers'] = [
  {
    kind: 'sort', title: 'Read the numbers',
    task: 'We describe a drink with two numbers from 0 to 10: first <b>how hot</b>, then <b>how sweet</b>. What kind of drink is each of these?',
    groups: [['hot', 'hot, not sweet'], ['both', 'hot and sweet'], ['cold', 'cold and sweet']],
    items: [
      ['(9, 1)', 'hot', '9 for hot, only 1 for sweet. Black tea, for example.'],
      ['(8, 9)', 'both', 'Both numbers are high. Hot chocolate, for example.'],
      ['(1, 9)', 'cold', 'Low heat, high sweetness. Lemonade, for example.'],
      ['(9, 2)', 'hot', 'Very close to (9, 1), so it is a similar drink.']],
    after: 'The order matters: (1, 9) and (9, 1) are very different drinks.'
  },
  {
    kind: 'gaps', bank: ['0', 'Hot'],
    task: 'The same idea in C#. Lemonade is very cold (1) and very sweet (9).',
    code: `
public record Drink(double Hot, double Sweet);

public class Menu
{
    public Drink Lemonade = new Drink(Hot: [[1]], [[Sweet]]: [[9]]);
}`,
    hints: ['how hot is it? The task says it.', 'the name of the second number.', 'how sweet is it?']
  }
];
