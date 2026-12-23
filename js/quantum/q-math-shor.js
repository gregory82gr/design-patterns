(function () {
  DPS.registerPattern({
    id: 'q-math-shor', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 14,
    name: 'Fourier, periods and Shor',
    tagline: 'Why a rhythm becomes a peak, how a peak becomes a period, and how a period gives the factors of a number.',
    lesson: {
      why: `<p>Shor’s algorithm is spread over two lessons of Level 1: the Fourier transform finds a period, and the verify pattern turns it into factors. Each lesson left out a “why”. Here are the three missing links, in the order in which the algorithm needs them.</p>`,
      concepts: [
        {
          title: 'Why wrong outputs cancel',
          also: ['q-interference'],
          from: ['q-qft', '<p>A pattern that repeats every r steps gives sharp peaks at multiples of 16/r. Everything else disappears. Who makes it disappear?</p>'],
          picture: '<p>Walk ten steps in the same direction and you are ten steps away. Walk ten steps and turn by the same angle after each one, and you go around in a circle, back to where you began.</p>',
          guide: { see: 'For one output k: the arrows of all inputs in the pattern, joined head to tail.', play: ['Period 4, output <b>1</b>: four arrows make a square and end at the start.', 'Output <b>4</b>: all in one line. This is a peak.', 'Go through all 16 outputs, then change the period.'], keep: 'An output survives only if the turn from one arrow to the next is a whole number of turns.' },
          see: { widget: 'qmTips' },
          formula: ['amplitude of k ~ Σ e^(2πi·xk/N)', 'peak when k·r/N is whole'],
          parts: [['x', 'the inputs in the pattern: r apart from each other'], ['e^(2πi·…)', 'an arrow of length 1, turned by that many full turns'], ['N', 'the number of outputs, 16 here'], ['~', '“in proportion to”: all outputs are scaled by the same number']],
          numbers: `<p>N = 16, r = 4, inputs 0, 4, 8, 12.</p>
<ul><li>k = 1: each arrow is 4/16 = ¼ turn further. 1 + i − 1 − i = <b>0</b>.</li><li>k = 4: each is 16/16 = 1 full turn further. 1 + 1 + 1 + 1 = <b>4</b>.</li></ul>
<p>If the pattern starts at 1 or 2 instead of 0, the whole figure is turned. Its length stays the same, so the peaks don’t move.</p>`,
          name: '<p>This is <a href="#/quantum/q-interference">interference</a> again. The two-path bench had two arrows, the Fourier transform has as many as the pattern has inputs. The complex numbers of the first page do all the work.</p>'
        },
        {
          title: 'From a peak to the period',
          from: ['q-qft', '<p>If r doesn’t divide the number of outputs, the peaks are blurry. The lesson mentioned “a continued-fraction trick” to find r anyway. What is the trick?</p>'],
          picture: '<p>A calculator shows 0.8340. You suspect a simple fraction behind it. 0.8 is 4/5, not very close. 5/6 is 0.8333: much better for such a small fraction. You stop there, because the next better one is far more complicated.</p>',
          guide: { see: 'We look for the period of 2ˣ with remainders by 21. The register has 9 qubits, so 512 outputs.', play: ['Start with the measured <b>427</b> and read the list of fractions.', 'Try <b>85</b>: the same period from another peak.', 'Try <b>171</b> or <b>256</b>. Why do they fail the check?'], keep: 'The measured number divided by 512 is close to (a whole number) ÷ r. The simplest close fraction shows r.' },
          see: { widget: 'qmFraction' },
          formula: ['y ÷ 2ⁿ ≈ j ÷ r', 'with r < N'],
          parts: [['y', 'the measured output'], ['2ⁿ', 'the number of outputs, 512 here'], ['j', 'which of the peaks it was, a random one'], ['N', 'the number to factor, 21; the period is always smaller']],
          numbers: `<p>427 ÷ 512 = 0.8340. Turn it over and take off the whole part, again and again:</p>
<ul><li>512 ÷ 427 = <b>1</b>, remainder 85</li><li>427 ÷ 85 = <b>5</b>, remainder 2</li><li>85 ÷ 2 = <b>42</b>, a large number: before it, the fraction was already very good.</li></ul>
<p>Stop before the 42: 1 ÷ (1 + 1 ÷ 5) = <b>5/6</b>. So r = 6. Check: 2⁶ = 64 = 3 × 21 + 1. ✓</p>`,
          name: '<p>This is the <b>continued fraction</b>, a method over 300 years old that runs on any computer. It also shows why Shor needs a check and sometimes a second try: 171/512 is close to 2/6, but as 1/3, and the 6 is lost.</p>'
        },
        {
          title: 'From the period to the factors',
          from: ['q-verify', '<p>For 15 and a = 7 the period was 4, and then gcd(7² ± 1, 15) gave 3 and 5. The optional box had the formula. But why should a rhythm know anything about factors?</p>'],
          picture: '<p>A clock with 15 hours. You don’t move the hand forward by 7, you <em>multiply</em> its position by 7. It jumps 1, 7, 4, 13 and is back at 1. Halfway around it stands on a number that is not 1, but whose square is. On a clock with a prime number of hours only one such number exists, the last hour. A second one betrays that the clock is made of two smaller ones.</p>',
          guide: { see: 'The jumps of the clock and what the halfway number tells us.', play: ['<b>15, a = 7</b>: halfway stands 4, and 4 × 4 = 16 leaves 1.', '<b>15, a = 14</b>: halfway stands the last hour. No luck, another a is needed.', '<b>35, a = 2</b>: a longer round, the same trick.'], keep: 'Halfway through the period stands a number whose square leaves 1. That splits N, unless it is the last hour.' },
          see: { widget: 'qmPowers' },
          formula: ['h = a^(r/2),  h² = 1 (mod N)', 'N divides (h − 1)(h + 1)'],
          parts: [['mod N', 'only the remainder after dividing by N counts'], ['r', 'the period: the first power of a that leaves 1'], ['h', 'the number halfway'], ['(h − 1)(h + 1)', 'the same as h² − 1']],
          numbers: `<p>15 and a = 7: 7² = 49 leaves <b>4</b>. (4 − 1) × (4 + 1) = 3 × 5 = 15. There they are.</p>
<p>21 and a = 2: r = 6 from the idea above, and 2³ = <b>8</b>. (8 − 1) × (8 + 1) = 7 × 9 = 63 = 3 × 21. The common divisors with 21 are 7 and <b>3</b>: 21 = 3 × 7.</p>`,
          name: '<p>Everything here except the period is easy for an ordinary computer. For a number with 600 digits the round is so long that no known classical method finds its length in reasonable time. The cancelling arrows do. This is why only one station on the assembly line of the <a href="#/quantum/q-verify">verify lesson</a> is a quantum one.</p>'
        }
      ],
      keep: [
        'The Fourier transform adds one arrow per input. Only where they all line up does an output survive.',
        'A measured peak divided by 2ⁿ is close to a fraction with r below the line. Continued fractions find it.',
        'Halfway through the period stands a number whose square leaves 1. It gives the factors.',
        'Each run may fail, so every result is checked with ordinary arithmetic.'
      ],
      leads: '<p>A method that finds factors would be a curiosity, if so many of the internet’s locks weren’t built on the belief that nobody can. The next page looks at <a href="#/quantum/q-math-security">those locks, today and tomorrow</a>.</p>',
      next: 'q-math-security'
    },
    quiz: [
      { q: 'With 16 outputs and period 8, which outputs are peaks?', options: ['0, 2, 4, 6, 8 …', '0 and 8 only', '1, 3, 5, 7 …', 'All of them'], answer: 0, explain: 'k × 8 ÷ 16 is whole for every even k. Peaks stand at the multiples of 16/8 = 2.' },
      { q: 'Why do most outputs of the Fourier transform have an amplitude of 0?', options: ['Their arrows go in a circle', 'They were never computed', 'The noise removes them', 'They are too large'], answer: 0, explain: 'If each arrow is turned a bit further than the last, the walk ends where it began.' },
      { q: 'A run gives r = 3 for a true period of 6. What tells you that it is wrong?', options: ['A quick classical check', 'A second quantum computer', 'The height of the peak', 'Nothing at all'], answer: 0, explain: '2³ = 8 does not leave the remainder 1 when divided by 21. One line of arithmetic is enough.' },
      { q: 'Which part of Shor’s algorithm needs a quantum computer?', options: ['Finding the period', 'Choosing the number a', 'Computing the fractions', 'Computing the divisors'], answer: 0, explain: 'All the other steps are fast on an ordinary computer.' }
    ]
  });
})();
