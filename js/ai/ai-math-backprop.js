(function () {
  DPS.registerPattern({
    id: 'ai-math-backprop', section: 'ai', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 14,
    name: 'Backpropagation',
    tagline: 'The error is seen at the end, but the weights are inside. Working backward tells each weight its part in the mistake.',
    lesson: {
      why: `<p>The training lesson named backpropagation once, in a box, as the way real training finds its slopes. It is the piece that connects the last page (every weight needs a slope) with the first one (a model is matrices and bends, one after another). We go backward through the model, from the last step to the first.</p>`,
      concepts: [
        {
          title: 'The error at the last step',
          from: ['ai-training', '<p>The model guesses, the next word is uncovered, and “each wrong guess nudges the weights a tiny bit”. What is the very first nudge?</p>'],
          picture: '<p>You handed out 100 votes among three candidates, and one of them won. The correction is plain: more votes for the winner, and take them back from the others, most from the one you trusted most.</p>',
          guide: { see: 'Three possible words with their scores, and the push that each score gets.', play: ['The real word is <b>sofa</b>, but the model preferred “mat”. Look at the two long bars.', 'Raise the score of sofa. The better the guess, the smaller all pushes become.', 'Choose another real word.'], keep: 'The push on a score is what it should have been, minus what it was. A perfect guess gives no push at all.' },
          see: { widget: 'lastError' },
          formula: ['slope of score i = pᵢ − yᵢ'],
          parts: [['pᵢ', 'the share softmax gave to word i'], ['yᵢ', '1 for the word that really came, 0 for all others']],
          numbers: `<p>Scores (2, 1, 0) for mat, sofa and moon give the shares (0.67, 0.24, 0.09). The text said “sofa”.</p>
<p>Slopes: (0.67 − 0, 0.24 − 1, 0.09 − 0) = <b>(0.67, −0.76, 0.09)</b>. We step against the slope, so sofa goes up and the others go down.</p>`,
          name: '<p>Softmax and the logarithm of the loss fit each other: together they leave this simple subtraction. All the learning of the model starts from this short list of numbers.</p>'
        },
        {
          title: 'Slopes multiply along a path',
          from: ['ai-training', '<p>In the figure of the tiny network, a weight on the left touches the output only through the neurons in between. How far does a small turn of it reach?</p>'],
          picture: '<p>Three gears in a row. Turn the first once, and the second turns 3 times. For each turn of the second, the third turns 2 times. So one turn of the first gives 6 turns of the third.</p>',
          formula: ['slope(L, w) =', 'slope(L, h) × slope(h, w)'],
          parts: [['L', 'the loss'], ['w', 'a weight early in the model'], ['h', 'a value in between that depends on w'], ['slope(a, b)', 'how much a changes when b changes a little; books write ∂a/∂b']],
          numbers: `<p>Let h = 3w and loss = h². At w = 1: h = 3 and the loss is 9.</p>
<ul><li>slope of the loss for h: 2h = 6</li><li>slope of h for w: 3</li><li>slope of the loss for w: 6 × 3 = <b>18</b></li></ul>
<p>Check with a nudge, as on the last page: at w = 1.01 the loss is 3.03² = 9.1809, and 0.1809 ÷ 0.01 ≈ <b>18.1</b>.</p>`,
          name: '<p>This is the <b>chain rule</b>. Each part of the model needs to know only its own slope. Nobody needs a formula for the whole model.</p>'
        },
        {
          title: 'One walk back, all slopes',
          from: ['ai-training', '<p>“Real training computes the slope for all parameters at once.” The nudge of the last page needs one run of the model per weight. How can one walk be enough?</p>'],
          picture: '<p>A parcel arrives broken. The shop asks its courier, the courier asks the depot, the depot asks the packer. Each asks only the one before, and one trip back along the chain finds everybody’s part in it.</p>',
          guide: { see: 'The smallest network with two layers: one input, one neuron, one output. The right answer is 1, but it says 2.', play: ['Press <b>One step back</b> four times. The red frame shows where you are.', 'Notice the neuron: its slope, 4, is all that the part before it needs.', 'Press <b>Turn both weights a little</b>. The loss falls from 1 to 0.11.'], keep: 'Every slope is made from the one after it. Nothing is calculated twice, so one walk back gives the slopes of all weights.' },
          see: { widget: 'backwardPass' },
          formula: ['slope of a weight =', 'slope behind × value before'],
          parts: [['slope behind', 'already known, because we come from the end'], ['value before', 'the number that was multiplied by the weight, kept from the forward run']],
          numbers: `<p>Input 2, weights 0.5 and 2: h = 1, y = 2, loss = (2 − 1)² = 1.</p>
<ul><li>output: 2 × (2 − 1) = 2</li><li>weight 2: 2 × 1 = <b>2</b></li><li>neuron: 2 × 2 = 4</li><li>weight 1: 4 × 2 = <b>8</b></li></ul>
<p>A step with learning rate 0.02 gives the weights 0.34 and 1.96. Now y = 1.33 and the loss is <b>0.11</b>.</p>`,
          name: '<p>The walk back costs a few times as much as the run forward, not billions of times as much. Without this shortcut, no model of today’s size could be trained. It also shows why <b>calling</b> a model is so much cheaper than <b>training</b> it: a call needs only the forward run.</p>'
        },
        {
          title: 'How the signal survives many layers',
          from: ['ai-attention', '<p>Large models stack dozens of layers; GPT-3 has 96. If slopes multiply along the path, what is left of them after 96 layers?</p>'],
          picture: '<p>A message whispered along a long line of people arrives as noise. Give everyone a written copy to pass on, with room for a note of their own, and the message survives.</p>',
          guide: { see: 'How much of the error signal reaches each layer on the way back. The last layer always gets 1.', play: ['Without a shortcut, go to 12 layers, then to 96. The first layers hear nothing.', 'Switch to <b>with a shortcut</b>: now something arrives.', 'With the shortcut, raise the slope of one layer to 0.5 and use many layers. Too much is a problem as well.'], keep: 'Multiplying many small numbers gives almost nothing. The shortcut adds 1 to each of them.' },
          see: { widget: 'depthFade' },
          formula: ['y = f(x) : slope s', 'y = x + f(x) : slope 1 + s'],
          parts: [['f(x)', 'what the layer computes: attention or feed-forward'], ['x +', 'the shortcut, called a residual connection'], ['s', 'the slope of the layer itself']],
          numbers: `<p>Let every layer have a slope of 0.1, and stack 12 of them.</p><ul><li>without: 0.1¹² = 0.000000000001</li><li>with: 1.1¹² ≈ <b>3.1</b></li></ul>
<p>This toy uses one number per layer. In a real model each layer has a whole matrix of slopes, but the same thing happens.</p>`,
          name: '<p>In a Transformer, each layer <b>adds</b> something to the vector of a word instead of replacing it. That fits what the lesson said: each round, the text gets a little more refined. It also shows why a softmax stuck at 0 and 1 is a problem. Its slope is almost 0, and a 0 in the chain silences everything before it.</p>'
        }
      ],
      keep: [
        'The first slope is simple: the share a word got, minus the share it should have had.',
        'Along a path, slopes multiply (the chain rule).',
        'Going backward reuses every result, so one walk gives all slopes.',
        'Shortcuts around the layers keep the signal alive in deep models.'
      ],
      leads: '<p>This completes the model: how it computes and how it learns. After training, the weights stand still, and so does what the model knows. Levels 2 to 4 build around that: they look facts up and measure the answers. The last page gives you <a href="#/ai/ai-math-search">the math for searching and measuring</a>.</p>',
      next: 'ai-math-search'
    },
    quiz: [
      { q: 'The model gave the right word 100%. How large is the push on its score?', options: ['0', '1', '100', '−1'], answer: 0, explain: 'The slope is p − y = 1 − 1 = 0. There is nothing to correct.' },
      { q: 'Turning a weight by 1 changes h by 3, and changing h by 1 changes the loss by 2. What is the slope of the loss for the weight?', options: ['6', '5', '1.5', '2'], answer: 0, explain: 'Slopes multiply along the path: 2 × 3 = 6.' },
      { q: 'Why does the calculation run from the end to the start?', options: ['Each slope needs the one after it', 'The first layers matter least', 'The input is not known yet', 'The last word comes first'], answer: 0, explain: 'The slope of a part is the slope behind it times its own, so the end must be known first.' },
      { q: 'What does a shortcut (residual connection) do in a deep model?', options: ['It keeps the error signal alive', 'It skips the hard words', 'It removes unused layers', 'It hides the later words'], answer: 0, explain: 'Each layer’s slope becomes 1 + s instead of s, so a long product does not vanish.' }
    ]
  });
})();
