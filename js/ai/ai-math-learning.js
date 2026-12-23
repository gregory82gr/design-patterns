(function () {
  DPS.registerPattern({
    id: 'ai-math-learning', section: 'ai', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 12,
    name: 'Loss and gradient descent',
    tagline: 'One number for “how wrong”, and one small direction for every knob: the math behind walking downhill in the fog.',
    lesson: {
      why: `<p>The training lesson showed a ball rolling down a hill. The height was the error and the left-right position was one knob. This page makes both exact: how the error of a language model is measured, how you feel the slope, and what changes when there are many knobs instead of one.</p>`,
      concepts: [
        {
          title: 'Surprise as a number',
          also: ['ai-hallucination'],
          from: ['ai-training', '<p>A box there gave the loss as −log(p), where p is the chance the model gave to the word that really came. Why a logarithm, and not simply “1 − p”?</p>'],
          picture: '<p>A forecaster said “80% rain” and it rains: no surprise. Another said “1% rain” and it pours. Being almost sure and wrong should cost far more than being unsure.</p>',
          guide: { see: 'The curve of the loss. The ball marks the chance the model gave to the word that came next in “The cat sat on the …”.', play: ['Tap <b>mat</b>, then <b>sofa</b>, then <b>moon</b>. The less expected the word, the higher the ball.', 'Compare how much the ball rises from sofa to moon with how little it moves to the right end.'], keep: 'The loss is 0 only for a word that was given 100%. It grows without limit as the chance goes to 0.' },
          see: { widget: 'surprise' },
          formula: ['loss = −ln(p)', 'perplexity = e^(average loss)'],
          parts: [['p', 'the chance the model gave to the word that really came'], ['ln', 'the natural logarithm: “e to which power gives this number?”'], ['perplexity', 'the loss turned back into “as if choosing among this many equal words”']],
          numbers: `<p>The <a href="#/ai/ai-math-probability">page on probability</a> multiplied chances along a sentence. A logarithm turns that product into a sum:</p>
<p>−ln(0.38 × 0.46) = −ln(0.38) − ln(0.46) ≈ 0.97 + 0.78 = <b>1.74</b>.</p>
<p>So the losses of single words can be added and averaged over a whole library. The average here is 0.87, and e⁰·⁸⁷ ≈ <b>2.4</b>: on these two words the model was as unsure as if it chose among 2.4 equal options.</p>`,
          name: '<p>Look at what is <em>not</em> in the formula: whether the sentence is true. The loss asks only how expected the next word was. The lesson on <a href="#/ai/ai-hallucination">why models make things up</a> starts from this point.</p>'
        },
        {
          title: 'Feeling the slope',
          from: ['ai-training', '<p>In the fog you can’t see the valley, but you can feel which way the ground slopes. What does “feel” mean for a number?</p>'],
          picture: '<p>You turn the shower tap a tiny bit and wait. Warmer or colder? How much? That one small test tells you which way to turn, and whether to turn gently.</p>',
          guide: { see: 'The simplest valley, (w − 3)². The dashed line goes through the ball and a point a nudge away.', play: ['Make the nudge smaller, from 1 to 0.01. The dashed line settles, and the number gets close to the exact slope.', 'Move the knob to <b>1</b>: the slope is negative, so the way down is to the right.', 'Move it to <b>3</b>, the lowest point. The slope there is 0.'], keep: 'A slope is a ratio: how much the loss changes, divided by how much you turned the knob.' },
          see: { widget: 'nudge' },
          formula: ['slope ≈ (L(w + h) − L(w)) ÷ h', 'L = (w − 3)²:', 'slope = 2 (w − 3)'],
          parts: [['w', 'the knob'], ['L(w)', 'the loss at that setting'], ['h', 'a tiny nudge'], ['slope', 'also called the derivative']],
          numbers: `<p>At w = 5 the loss is (5 − 3)² = 4. At w = 5.01 it is 2.01² = 4.0401.</p>
<p>(4.0401 − 4) ÷ 0.01 = <b>4.01</b>. The exact rule gives 2 × (5 − 3) = <b>4</b>.</p>
<p>The slope is positive: turning the knob up makes things worse, so turn it down.</p>`,
          name: '<p>The rule on the last line gives the slope without any test. For a real model it is worth a lot, because every test would mean running the whole model again. How to get such rules for billions of weights is the subject of the next page.</p>'
        },
        {
          title: 'All knobs at once',
          from: ['ai-training', '<p>The step of one knob was “old value minus learning rate times slope”. A model has billions of knobs. Must they take turns?</p>'],
          picture: '<p>You are on a hillside with two directions, north and east. Feel the slope in each one separately, then take one step that goes down in both.</p>',
          guide: { see: 'The valley from above. Every ring joins points of equal loss, like the height lines on a hiking map. The ball starts at knobs (2, 1).', play: ['Press <b>One step</b> a few times. The path crosses the rings and curves toward the center.', 'Start over with a learning rate of <b>0.22</b>: knob 2 jumps from side to side but still arrives.', 'Start over with <b>0.27</b>: each jump is larger than the last.'], keep: 'One list of slopes moves all knobs together. The steepest direction decides how large the learning rate may be.' },
          see: { widget: 'twoKnobs' },
          formula: ['w ← w − η ∇L'],
          parts: [['w', 'all the knobs, as one long vector'], ['∇L', 'the gradient: the list of all slopes, one per knob'], ['η', 'the learning rate (“eta”)'], ['←', '“becomes”']],
          numbers: `<p>The loss in the figure is w₁² + 4w₂². At (2, 1) it is 4 + 4 = <b>8</b>, and the slopes are 2 × 2 = 4 and 8 × 1 = 8.</p>
<p>With η = 0.1: (2, 1) − 0.1 × (4, 8) = <b>(1.6, 0.2)</b>. The loss there is 2.56 + 0.16 = <b>2.72</b>.</p>`,
          name: '<p>The gradient is a vector, just like the ones in Circle 0, only with billions of numbers. It points uphill, so the step goes the opposite way. This is also one reason why training needs so much memory: next to every weight, the computer must keep its slope.</p>'
        }
      ],
      keep: [
        'The loss is the surprise at the word that really came. Confident mistakes cost most.',
        'Logarithms turn the product of chances into a sum, so losses can be averaged.',
        'A slope says how much the loss changes when a knob turns a little.',
        'The gradient is the list of all slopes. One step moves every knob at once.'
      ],
      leads: '<p>One thing is missing. For the two knobs in the figure, the slopes came from a simple rule. In a real model a weight sits deep inside, many layers away from the loss. How does it learn its slope? That is <a href="#/ai/ai-math-backprop">backpropagation</a>.</p>',
      next: 'ai-math-backprop'
    },
    quiz: [
      { q: 'Which prediction gets the largest loss?', options: ['1% for the word that came', '50% for the word that came', '90% for the word that came', '30% for the word that came'], answer: 0, explain: '−ln(0.01) ≈ 4.6. The less the model expected the real word, the larger the loss.' },
      { q: 'The slope of the loss for a knob is negative. Which way should the knob turn?', options: ['Up', 'Down', 'Back to zero', 'It should stay'], answer: 0, explain: 'A negative slope means the loss falls when the knob goes up.' },
      { q: 'A knob is at 2, its slope is 4 and the learning rate is 0.1. What is its next value?', options: ['1.6', '2.4', '−2', '0.8'], answer: 0, explain: '2 − 0.1 × 4 = 1.6.' },
      { q: 'What does the gradient contain?', options: ['One slope for every weight', 'One loss for every word', 'One chance for every token', 'One vector for every layer'], answer: 0, explain: 'It is the list of all slopes, as long as the list of weights.' }
    ]
  });
})();
