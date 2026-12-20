(function () {
  DPS.registerPattern({
    id: 'ai-similarity', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 16,
    name: 'How alike are two things?',
    tagline: 'Distance, angle and the dot product: three ways to turn \u201Cthese two are similar\u201D into a number.',
    lesson: {
      why: `<p>\u201CFind me answers like this question.\u201D \u201CShow products similar to this one.\u201D \u201CWhich word fits here?\u201D Most of what AI does comes down to one question: <b>how alike are these two things?</b></p>
<p>Once things are vectors, \u201Calike\u201D becomes something you can measure. This lesson shows the three measures that AI uses, each one in 3D first, where you can see it. By the end, <b>cosine similarity</b>, the measure behind search by meaning, will be an old friend.</p>`,
      before: ['ai-vectors'],
      concepts: [
        {
          title: 'Distance: how far apart they are',
          picture: `<p>On a map of your town, the houses closest to yours are your neighbors. You don\u2019t need to know anything about the people inside: being close on the map is enough to say \u201Cthese are near each other\u201D.</p>`,
          guide: { see: 'The fruits in 3D again: sweet, crunchy, big. A dashed line joins the two selected fruits, and the number on it is their <b>distance</b>.', play: ['Start with <b>apple + pear</b>: a short line, they are alike in all three numbers.', 'Tap <b>apple + carrot</b>: still fairly close. Both are very crunchy and medium sized, even though one is a vegetable.', 'Tap <b>grape + watermelon</b>: both sweet, but the size is so different that they end up far apart.', 'Tap any fruit and then another to measure your own pair. Turn the space to see the line from the side.'], keep: 'Distance is the length of the straight line between two points. Small distance means alike in every number at once. One big difference (like size) is enough to make two things far apart.' },
          see: { widget: 'distance3d' },
          name: `<p>The straight-line distance between two points is the <dfn>Euclidean distance</dfn>. It is the length of the difference vector <code>b \u2212 a</code> from the last lesson. Zero means identical; the bigger it is, the less alike the two things are.</p>`
        },
        {
          title: 'Direction: which way they point',
          picture: `<p>Two friends both love jazz and hate horror films. One goes to two concerts a year, the other to twenty. Their <em>amounts</em> differ a lot, but their <em>tastes</em> point the same way. To compare tastes, you look at the direction and ignore the size.</p>`,
          guide: { see: 'Two arrows from the center, <b>a</b> and <b>b</b>, set by the sliders. The scale shows their <b>cosine similarity</b>, from −1 (opposite) through 0 (unrelated) to 1 (same way). The text gives the angle between them.', play: ['Tap <b>same way, one longer</b>: b is twice as long as a, and the cosine is exactly 1. Length doesn\u2019t count.', 'Tap <b>right angle</b>: one points along x, the other up. Cosine 0: they have nothing in common.', 'Tap <b>opposite</b>: the arrows point in opposite directions. Cosine −1.', 'Move one slider at a time and watch the dot on the scale slide.'], keep: 'Cosine similarity compares only the <b>direction</b> of two arrows. Same way: 1. Right angle: 0. Opposite: −1. A long and a short arrow pointing the same way are as similar as it gets. That is why it is the favorite measure for comparing meanings.' },
          see: { widget: 'angle3d' },
          name: `<p>The <dfn>angle</dfn> between two vectors measures how differently they point. <dfn>Cosine similarity</dfn> turns the angle into a score from \u22121 to 1: 1 for 0\u00B0, 0 for 90\u00B0, \u22121 for 180\u00B0. It ignores the lengths, so a short text and a long text about the same topic can still score close to 1.</p>`
        },
        {
          title: 'The dot product: agreeing number by number',
          picture: `<p>Anna and Ben rate film types from \u22125 (hate) to 5 (love). Where both love something, or both hate it, they agree: a point for the friendship. Where one loves what the other hates, they disagree: a point against. Add it all up and you know how well their tastes match.</p>`,
          guide: { see: 'Two sets of sliders: what Anna and Ben think of action, comedy and romance. For each type, the two scores are multiplied; a green bar means they agree, a red bar means they disagree. The total is the <b>dot product</b>.', play: ['Look at the start: both love action (4 × 5 = 20) and both dislike romance (−3 × −2 = 6). Big positive total.', 'Set Ben\u2019s <b>action</b> to −5: one big disagreement (−20) and the total drops below zero.', 'Make Ben\u2019s numbers the exact opposite of Anna\u2019s: the total is as negative as it can get.', 'Watch the cosine at the end: it is the same comparison, with the lengths taken out.'], keep: 'The dot product multiplies matching numbers and adds the results. Same sign (both like, or both dislike) adds; opposite signs subtract. Cosine similarity is the dot product divided by the two lengths, so only the direction is left.' },
          see: { widget: 'dotbars' },
          name: `<p>The <dfn>dot product</dfn> of two vectors is the sum of the products of their matching numbers: <code>a \u00B7 b = a\u2081b\u2081 + a\u2082b\u2082 + a\u2083b\u2083</code>. Positive means they mostly agree, zero means unrelated, negative means they mostly disagree. Inside an LLM, <b>attention</b> uses dot products to decide which words matter to each other; you will see that in Circle 2.</p>`
        },
        {
          title: 'Nearest neighbors: search by similarity',
          picture: `<p>A friend describes a fruit they ate on holiday: \u201Cvery sweet, crunchy, smallish\u201D. You can\u2019t name it, but you can say \u201Cit sounds like a pear or an apple\u201D. You found the known fruits that sit closest to the description.</p>`,
          guide: { see: 'The fruits in 3D and a big <b>?</b>: a mystery fruit you describe with the three sliders. Lines join it to its <b>three nearest</b> fruits; the rest fade.', play: ['Read the starting answer: sweet 7, crunchy 8, big 3 is closest to apple, pear and carrot.', 'Set <b>big</b> to 10: the watermelon and the coconut become the neighbors.', 'Set sweet 1, crunchy 3, big 3: the lemon wins.', 'Turn the space to check that the lines really go to the closest dots.'], keep: 'To search by similarity, describe what you are looking for with the same numbers, then return the items closest to it. Search by meaning in AI is exactly this, with sentences instead of fruits.' },
          see: { widget: 'nearest3d' },
          name: `<p>Finding the items closest to a query is <dfn>nearest neighbor search</dfn>; asking for the best k of them is <dfn>k-nearest neighbors</dfn> (k-NN). With millions of items, special <dfn>vector indexes</dfn> find the nearest ones without measuring every single distance. Level 2 builds search by meaning (RAG) on exactly this.</p>`
        }
      ],
      hood: [
        {
          title: 'The three formulas',
          html: `<p>For two 3D vectors a = (a\u2081, a\u2082, a\u2083) and b = (b\u2081, b\u2082, b\u2083):</p>
<p class="formula">distance = \u221A((a\u2081\u2212b\u2081)\u00B2 + (a\u2082\u2212b\u2082)\u00B2 + (a\u2083\u2212b\u2083)\u00B2)</p>
<p class="formula">a \u00B7 b = a\u2081b\u2081 + a\u2082b\u2082 + a\u2083b\u2083</p>
<p class="formula">cosine = (a \u00B7 b) \u00F7 (|a| \u00D7 |b|)</p>
<p>Example, apple (6, 9, 4) and pear (7, 6, 4):</p>
<ul><li>distance = \u221A(1 + 9 + 0) = \u221A10 \u2248 <b>3.2</b></li>
<li>a \u00B7 b = 42 + 54 + 16 = <b>112</b></li>
<li>|apple| = \u221A133 \u2248 11.5, |pear| = \u221A101 \u2248 10.0, so cosine = 112 \u00F7 115.9 \u2248 <b>0.97</b></li></ul>`
        },
        {
          title: 'Why cosine is the dot product in disguise',
          html: `<p>There is a neat fact from geometry: a \u00B7 b = |a| \u00D7 |b| \u00D7 cos(angle). So the dot product mixes two things, how long the arrows are and how well they point together. Dividing by the lengths removes the first and leaves only the cosine of the angle.</p>
<p>If every vector is scaled to length 1 first (\u201Cnormalized\u201D), the lengths are 1 and the dot product <em>is</em> the cosine. That is why vector databases often store normalized vectors and compute plain dot products: it is faster and gives the same ranking.</p>`
        }
      ],
      dev: [
        'Pick one measure and use it everywhere for the same data. Most embedding models are designed for cosine similarity; their documentation says which one to use.',
        '<code>TensorPrimitives</code> in .NET has <code>Distance</code>, <code>Dot</code> and <code>CosineSimilarity</code>, all fast on long vectors.',
        'Remember the direction of the scale: for distance, smaller is more similar; for cosine and dot product, bigger is more similar. Mixing them up sorts your results backwards.'
      ],
      code: `using System.Numerics.Tensors;

float[] apple = [6f, 9f, 4f];
float[] pear  = [7f, 6f, 4f];

float distance = TensorPrimitives.Distance(apple, pear);          // about 3.16
float dot      = TensorPrimitives.Dot(apple, pear);               // 112
float cosine   = TensorPrimitives.CosineSimilarity(apple, pear);  // about 0.97`,
      myths: [
        ['\u201CA cosine of 0.5 means 50% similar.\u201D', 'Cosine is not a percentage. What counts as \u201Csimilar\u201D depends on the model; compare scores with each other, not with a fixed meaning.'],
        ['\u201CDistance and cosine always agree.\u201D', 'Often, not always. A short and a long arrow pointing the same way have cosine 1 but can be far apart. That is why direction is preferred for meaning.']
      ],
      keep: [
        'Distance: the length of the line between two points. Smaller means more alike.',
        'Cosine similarity: how closely two arrows point the same way, from \u22121 to 1. Length doesn\u2019t count.',
        'Dot product: multiply matching numbers and add. Positive means agreement; it is the core of attention in LLMs.',
        'Nearest neighbor search: describe the query with the same numbers and return the closest items. This is search by meaning.'
      ],
      next: 'ai-dimensions'
    },
    quiz: [
      { q: 'Two arrows point the same way, one twice as long. What is their cosine similarity?', options: ['1', '0.5', '2', '0'], answer: 0, explain: 'Cosine looks only at direction, so same direction means 1, whatever the lengths.' },
      { q: 'Two arrows are at a right angle. What does their cosine of 0 tell you?', options: ['They are unrelated', 'They are identical', 'They are opposite', 'One of them is empty'], answer: 0, explain: 'A right angle means no shared direction: cosine 0, unrelated.' },
      { q: 'What is the dot product of (2, 0, 1) and (3, 5, 4)?', options: ['10', '15', '6', '24'], answer: 0, explain: '2\u00D73 + 0\u00D75 + 1\u00D74 = 6 + 0 + 4 = 10.' },
      { q: 'Anna loves comedy (5), Ben hates it (\u22124). How does this pair change their dot product?', options: ['It lowers it by 20', 'It raises it by 20', 'It raises it by 1', 'It doesn\u2019t change it'], answer: 0, explain: '5 \u00D7 \u22124 = \u221220: opposite signs mean disagreement, so the total goes down.' },
      { q: 'For distance, which value means \u201Cmost similar\u201D?', options: ['The smallest', 'The largest', 'Exactly 1', 'A negative one'], answer: 0, explain: 'Distance 0 means identical; the closer to 0, the more alike.' },
      { q: 'What does nearest neighbor search return?', options: ['The items closest to the query', 'The items with the longest arrows', 'A random sample of items', 'The newest items first'], answer: 0, explain: 'It measures how close each item is to the query and returns the closest ones.' }
    ]
  });
})();
