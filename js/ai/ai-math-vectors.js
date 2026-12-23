(function () {
  DPS.registerPattern({
    id: 'ai-math-vectors', section: 'ai', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 15,
    name: 'Vectors and matrices',
    tagline: 'The two kinds of number lists a language model is made of: arrows that hold meaning, and tables that move them.',
    lesson: {
      why: `<p>Level 0 started with things described by numbers and ended with a model full of knobs. This page fills in what lies between the two. It starts from the arrows of Circle 0, shows what a table of numbers does to an arrow, and ends with the picture of a neural network that you saw in the training lesson.</p>
<p>One small sentence, “The cat sat on the mat”, comes along through the first five pages of this part.</p>`,
      concepts: [
        {
          title: 'Why the cosine measures an angle',
          from: ['ai-similarity', '<p>The dot product multiplies matching numbers and adds them. The lesson said that, for arrows of length 1, this <em>is</em> the cosine of the angle. Why would adding products know anything about angles?</p>'],
          picture: '<p>Two hands of a clock have the same length. If you know how far apart their tips are, you know the angle between them, without a protractor.</p>',
          guide: { see: 'Two arrows of length 1. The dashed line joins their tips.', play: ['Set the angle to <b>0°</b>: the tips touch, and the cosine is 1.', 'Set it to <b>90°</b>: the cosine is 0 and the distance squared is 2.', 'Go to <b>180°</b>: cosine −1, distance squared 4, the largest possible.'], keep: 'When the lengths are fixed, distance and cosine tell the same story. One goes up exactly when the other goes down.' },
          see: { widget: 'unitArrows' },
          formula: ['|a − b|² = |a|² + |b|² − 2 a·b', 'if |a| = |b| = 1:', '|a − b|² = 2 − 2 cos θ'],
          parts: [['|a − b|', 'the distance between the two tips'], ['a · b', 'the dot product'], ['θ', 'the angle between the arrows (“theta”)']],
          numbers: `<p>Take a = (1, 0) and b = (0.6, 0.8). Both have length 1.</p>
<ul><li>a · b = 1 × 0.6 + 0 × 0.8 = <b>0.6</b></li><li>a − b = (0.4, −0.8), and its length squared is 0.16 + 0.64 = <b>0.8</b></li><li>2 − 2 × 0.6 = <b>0.8</b>, the same number.</li></ul>
<p>The first line is ordinary algebra: multiply out (a − b) · (a − b). Geometry has the same line with |a| |b| cos θ in place of a · b (the law of cosines). So the two must be equal.</p>`,
          name: '<p>This is why a vector database may sort by dot product, cosine or distance and return the <b>same order</b>, as long as all vectors have length 1. The <a href="#/ai/ai-vector-search">vector search lesson</a> uses that fact.</p>'
        },
        {
          title: 'A matrix moves every arrow at once',
          from: ['ai-training', '<p>The figure of the tiny network had 20 lines between its circles, and every line was a weight. How do 20 loose numbers turn one arrow into another?</p>'],
          picture: '<p>Draw a face on a sheet of rubber and pull the sheet. Every point moves, but by one common rule. If you know where two corners went, you know where everything went.</p>',
          guide: { see: 'A grid, a dashed square, and where the matrix sends them.', play: ['Try <b>Stretch</b>, <b>Quarter turn</b> and <b>Lean</b>. Lines stay straight and evenly spaced.', 'Try <b>Flatten</b>: the whole plane lands on one line. What was different before can now look the same.'], keep: 'A matrix is a rule for moving arrows. Its rows say where the basic arrows (1, 0) and (0, 1) land. All other arrows follow.' },
          see: { widget: 'matrixGrid' },
          formula: ['y = x W', 'yⱼ = x₁W₁ⱼ + x₂W₂ⱼ + … '],
          parts: [['x', 'the arrow that goes in, a row of numbers'], ['W', 'the matrix, a table of weights'], ['y', 'the arrow that comes out'], ['yⱼ', 'its number j: the dot product of x with column j']],
          numbers: `<p>Let x = (2, 1) and let W have the rows (1, 0) and (1, 1).</p>
<p>y = 2 × (1, 0) + 1 × (1, 1) = <b>(3, 1)</b>.</p>
<p>The tiny network goes from 3 numbers to 4, then to 2. That takes a table of 3 × 4 = 12 weights and one of 4 × 2 = 8, together the <b>20</b> lines of the figure.</p>
<p class="muted small">Many books write W x, with x as a column. It is the same calculation with rows and columns exchanged.</p>`,
          name: '<p>The lines of the network are not loose numbers. Each group of lines is one matrix, and one layer of a network is one such move. “70 billion parameters” means the total size of all those tables.</p>'
        },
        {
          title: 'How a word becomes a vector',
          from: ['ai-embeddings', '<p>Inside an LLM, the very first step turns every token id into a vector. An id such as 1 is only a label. Where does the vector come from?</p>'],
          picture: '<p>A cloakroom ticket says 1. The number tells you nothing about the coat. You go to hook 1 and take what hangs there.</p>',
          guide: { see: 'A toy embedding table with one row for each of three tokens.', play: ['Tap the three words and watch which row is used.', 'Read the sum below the table: the zeros switch off all the other rows.'], keep: 'Looking up a row and multiplying by a matrix are the same thing here. So the embedding table is one more matrix of weights.' },
          see: { widget: 'lookup' },
          formula: ['embedding = x E'],
          parts: [['x', 'all zeros, with a single 1 at the place of the token id (a “one-hot” vector)'], ['E', 'the embedding table: one row per token of the vocabulary']],
          numbers: `<p>“cat” has id 1 in our table of three: x = (0, 1, 0).</p><p>x E = 0 × (1, 0, 0) + 1 × (0, 1, 0) + 0 × (0, 1, 1) = <b>(0, 1, 0)</b>.</p>
<p>A real one: GPT-2, in its small version, knows 50,257 tokens and gives each 768 numbers. Its table holds 50,257 × 768 ≈ <b>38.6 million</b> weights, about a third of that model.</p>`,
          name: '<p>Because the table is made of weights, training adjusts it like all the others. That is what “no one places the words by hand” means: the positions on the map are learned.</p>'
        },
        {
          title: 'Why a network needs a bend',
          from: ['ai-training', '<p>The figure said that every neuron adds up what arrives and passes it through “a simple bend”. What would be lost without the bend?</p>'],
          picture: '<p>A steel ruler can’t follow a curved road on a map. A folding ruler can: each joint is one bend, and with enough joints it follows any road.</p>',
          guide: { see: 'A dashed curve that a network should imitate, and what it can do with a given number of bends.', play: ['Leave it at <b>0</b>: only a straight line is possible.', 'Go up one at a time. At first the line may miss the curve by more, then it starts to follow it.', 'Set it to <b>16</b>: you can hardly tell the two apart.'], keep: 'Each neuron adds one bend. Many simple bends together can follow a complicated curve.' },
          see: { widget: 'bends' },
          formula: ['y = max(0, x W₁) W₂'],
          parts: [['x W₁', 'the first matrix moves the arrow'], ['max(0, …)', 'the bend: negative numbers become 0 (called ReLU)'], ['W₂', 'the second matrix moves the result']],
          numbers: `<p>Use one number instead of an arrow. Multiply by 2, then by 3: that is just “multiply by 6”. Two layers without a bend are <b>one</b> layer, however many you stack.</p>
<p>Now with the bend: max(0, x) + max(0, −x). For x = 3 it gives 3 + 0 = <b>3</b>, and for x = −3 it gives 0 + 3 = <b>3</b>. This is a V shape, which no single multiplication can draw.</p>`,
          name: '<p>The bend is what makes depth worth having. It is also inside the <b>feed-forward</b> part of every layer in the <a href="#/ai/ai-attention">Transformer figure</a>, usually in a smoother form than max(0, x).</p>'
        }
      ],
      keep: [
        'For arrows of length 1, dot product, cosine and distance give the same ranking.',
        'A matrix moves every arrow by one common rule. A layer of a network is such a matrix.',
        'The embedding table is a matrix too. A token id only chooses its row.',
        'Without a bend between them, many layers would collapse into one.'
      ],
      leads: '<p>We can now carry a sentence through the model: ids become vectors, and matrices and bends move them. At the end stands one score for every token of the vocabulary. The next page is about the last step, <a href="#/ai/ai-math-probability">from scores to chances</a>.</p>',
      next: 'ai-math-probability'
    },
    quiz: [
      { q: 'All vectors in a database have length 1. You switch from cosine to distance. What happens to the ranking?', options: ['It stays the same', 'It is turned upside down', 'It becomes random', 'Long texts move to the top'], answer: 0, explain: 'Distance squared is 2 − 2 × cosine, so the nearest item is also the one with the highest cosine.' },
      { q: 'A layer takes 3 numbers in and gives 4 numbers out. How many weights are in its matrix?', options: ['12', '7', '4', '81'], answer: 0, explain: '3 rows of 4 numbers: one weight for every pair of input and output.' },
      { q: 'What does a token id do in the embedding table?', options: ['It chooses a row', 'It measures the meaning', 'It scales the table', 'It adds a new column'], answer: 0, explain: 'The id is only a label. The vector is the row stored at that place.' },
      { q: 'Two layers follow each other with no bend between them. What are they worth?', options: ['One single layer', 'Twice as many bends', 'A curve of any shape', 'Nothing at all'], answer: 0, explain: 'Multiplying by one matrix and then another is the same as multiplying by one combined matrix.' }
    ]
  });
})();
