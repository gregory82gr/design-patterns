(function () {
  const rows = DPS.ai.fruit.slice(0, 6).map(([n, v]) => `<tr><th>${n}</th><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td><td><code>(${v.join(', ')})</code></td></tr>`).join('');

  DPS.registerPattern({
    id: 'ai-numbers', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 12,
    name: 'Describing things with numbers',
    tagline: 'One number puts a thing on a line, two put it on a map, three put it in a room. This is the idea every AI model is built on.',
    lesson: {
      why: `<p>A computer can\u2019t taste an apple or read a word the way you do. It can only work with <b>numbers</b>. So every AI system starts by describing things as short lists of numbers, and then does everything else, comparing, searching, predicting, with those lists.</p>
<p>This lesson has no AI in it at all. It is the center of the circles: if this part feels obvious by the end, everything outside it will make sense. We use fruit, because everyone knows what sweet and crunchy mean.</p>`,
      concepts: [
        {
          title: 'One number: a place on a line',
          picture: `<p>A thermometer describes the weather with one number. 30\u00B0 is hot, 5\u00B0 is cold, and you can say that 28\u00B0 is \u201Cclose to\u201D 30\u00B0 without feeling anything. One number already lets us put things in order and say what is near what.</p>`,
          guide: { see: 'A line from 0 to 10. Each dot is a fruit, placed by <b>one number</b>: how sweet it is (lemon 1, banana 8). Dots with the same number are stacked on top of each other.', play: ['Tap <b>lemon</b>: it sits alone at the sour end.', 'Tap <b>apple</b>: it shares the spot 6 with <b>peach</b>. One number can\u2019t tell them apart.', 'Tap the stack at <b>8</b>: banana, grape and cherry all look the same.'], keep: 'One number gives each thing a <b>place</b> on a line, and places can be compared: nearer means more alike. But one number describes only one quality, so very different things can land on the same spot.' },
          see: { widget: 'line1d' },
          name: `<p>The line is an <dfn>axis</dfn>, and the number that places a fruit on it is its <dfn>coordinate</dfn>. A quality we choose to measure (here, sweetness) is called a <dfn>feature</dfn>. With one axis we are in <dfn>one dimension</dfn> (1D).</p>`
        },
        {
          title: 'Two numbers: a place on a map',
          picture: `<p>A seat in the cinema is \u201Crow 7, seat 12\u201D. A square on a chessboard is \u201Ce4\u201D. Two numbers pin down one spot on a flat surface, because there are two directions to move in: left\u2013right and up\u2013down.</p>`,
          guide: { see: 'A flat map. Going <b>right</b> means sweeter; going <b>up</b> means bigger. Each fruit now has two numbers, so it gets a spot on the map instead of on a line.', play: ['Tap <b>watermelon</b>: far up (big) and quite far right (sweet).', 'Tap <b>grape</b> and <b>cherry</b>: small and sweet, they sit in the same corner.', 'Tap <b>apple</b>: it still sits exactly on top of <b>peach</b>. Same sweetness, same size.'], keep: 'Two numbers place a thing on a map. The fruits are spread out better than on the line, but apple and peach still overlap: to tell them apart we need a quality in which they differ.' },
          see: { widget: 'fruits', opts: { dims: 2 } },
          name: `<p>A flat map with two axes is a <dfn>2D coordinate system</dfn>. The point where both numbers are zero is the <dfn>origin</dfn>. We write a point as <code>(sweet, big)</code>, for example banana = <code>(8, 5)</code>: first number along the first axis, second along the second. The order always matters.</p>`
        },
        {
          title: 'Three numbers: a place in a room',
          picture: `<p>To say where a fly is in a room, you need three numbers: how far from the left wall, how far from the front wall, and how high above the floor. A room has three directions, so a place in it needs three numbers.</p>`,
          guide: { title: 'How to use this 3D space (start here)', see: 'A box seen from an angle, like a room. The floor has a grid. Three axes leave the corner: <b>sweet</b> (to the right), <b>crunchy</b> (into the picture) and <b>big</b> (up). When you tap a fruit, dashed lines drop from it to the floor and run to the axes, so you can read its three numbers.', play: ['Tap <b>apple</b>, then <b>peach</b>. On the flat map they overlapped. Here apple is far back (crunchy 9), peach is near the front (crunchy 2).', '<b>Drag</b> the empty part of the picture left and right to turn the room. Drag up and down to look from higher or lower.', 'Press <b>Front</b>: the crunchy axis points straight at you and disappears, and you are back to the flat map. Apple and peach overlap again.', 'Press <b>Top</b>: now you look down on the floor, and the <b>big</b> axis disappears.'], keep: 'Three numbers give each thing a place in a 3D space. Every extra number is an extra direction, and it separates things that looked identical before. Looking at 3D from the front loses one number: a flat picture of a space can hide differences that are really there.' },
          see: { widget: 'fruits', opts: { dims: 3 } },
          name: `<p>Three axes make a <dfn>3D coordinate system</dfn>. Each axis is one <dfn>dimension</dfn>, so a fruit described by three features is a point in three dimensions, written <code>(sweet, crunchy, big)</code>: apple = <code>(6, 9, 4)</code>. The more dimensions, the finer the distinctions we can make.</p>`
        },
        {
          title: 'A list of numbers is a description',
          picture: `<p>A doctor\u2019s chart for a patient is a list: height, weight, temperature, pulse. Two patients with similar lists are probably in a similar state, and the doctor can see that from the numbers alone, without looking at the patients.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Fruit</th><th>sweet</th><th>crunchy</th><th>big</th><th>As one list</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="small muted">The same fruits as above. Each row is one fruit, each column one feature. Read a row and you know where the fruit sits in the 3D space.</p>` },
          name: `<p>Once a thing is a list of numbers, a computer can store it, compare it and search through millions of them quickly. In the next lesson we will start calling such a list a <dfn>vector</dfn>. Later we will see that AI models describe <b>words and sentences</b> exactly like this, only with hundreds of numbers instead of three, and with numbers they learn by themselves instead of ones we choose.</p>`
        }
      ],
      hood: [
        {
          title: 'How a 3D space is drawn on a flat screen',
          html: `<p>Your screen is flat, so the 3D picture is a <b>projection</b>, the same trick as a shadow on a wall. For each point (x, y, z) the program:</p>
<ol><li>turns it around the vertical axis by the angle you dragged (using sine and cosine),</li><li>tilts it up or down by the second angle,</li><li>throws away the depth and keeps the left\u2013right and up\u2013down numbers as screen position.</li></ol>
<p>That is why the <b>Front</b> view hides the crunchy axis: after projection, its numbers all land on the same spot. Points far away are drawn a little smaller and behind the near ones, which helps your eye feel the depth.</p>`
        }
      ],
      dev: [
        'In code, a point is just an array or a small record: <code>float[] apple = [6f, 9f, 4f];</code>. The position in the array is the axis, so keep the order the same everywhere.',
        'Use the same scale for every feature where you can (here 0 to 10). If one feature runs 0 to 10,000, it will drown out the others when you compare.',
        'AI libraries in .NET use <code>float[]</code> or <code>ReadOnlyMemory&lt;float&gt;</code> for these lists. You will meet them when we get to embeddings.'
      ],
      code: `// Three features per fruit: sweetness, crunchiness, size (0 to 10).
float[] apple = [6f, 9f, 4f];
float[] peach = [6f, 2f, 4f];

// Same sweetness and size, very different crunchiness.
for (int axis = 0; axis < apple.Length; axis++)
    Console.WriteLine($"axis {axis}: {apple[axis]} vs {peach[axis]}");`,
      myths: [
        ['\u201CNumbers can\u2019t describe something like taste.\u201D', 'They can\u2019t describe it perfectly, but a few well-chosen numbers capture enough to compare and sort. Adding more numbers makes the description finer.'],
        ['\u201C3D is the limit.\u201D', 'It is the limit of what we can draw. A list can have as many numbers as we like; the fourth lesson of this circle shows that the same ideas still work.']
      ],
      keep: [
        'A computer describes things as lists of numbers. Each number measures one quality (a feature).',
        'One number places a thing on a line, two on a map, three in a 3D space. Each number is one dimension.',
        'A point is written as its numbers in a fixed order, for example apple = (6, 9, 4).',
        'More dimensions separate things that look the same with fewer. A flat view of a space can hide real differences.'
      ],
      next: 'ai-vectors'
    },
    quiz: [
      { q: 'Apple and peach sit on the same spot of the sweet\u2013big map. Why?', options: ['Same sweetness and size', 'The map is drawn wrong', 'They are the same fruit', 'The map has too many fruits'], answer: 0, explain: 'On a 2D map only two numbers count. Apple and peach share both, so they overlap until we add crunchiness.' },
      { q: 'How many numbers do you need to place a point in a 3D space?', options: ['Three numbers', 'Two numbers', 'One number', 'Six numbers'], answer: 0, explain: 'One number per dimension: three dimensions, three numbers.' },
      { q: 'A fruit is written (6, 9, 4) as (sweet, crunchy, big). How crunchy is it?', options: ['9', '6', '4', '19'], answer: 0, explain: 'The order is fixed: the second number is crunchiness.' },
      { q: 'In the 3D space you press Front. What happens?', options: ['The depth axis disappears', 'All fruits get bigger', 'A fourth axis appears', 'The fruits change places'], answer: 0, explain: 'Looking straight along one axis hides it, so you see a flat 2D map again.' },
      { q: 'What is a feature?', options: ['One quality we measure', 'A fruit on the map', 'The center of the space', 'The picture of a space'], answer: 0, explain: 'A feature is one measured quality, such as sweetness. Each feature becomes one axis.' },
      { q: 'Why add a third number to the fruit description?', options: ['To tell more things apart', 'To make the picture prettier', 'To make the numbers smaller', 'Because maps need three'], answer: 0, explain: 'Each extra feature is an extra direction, and it separates things that were identical with fewer numbers.' }
    ]
  });
})();
