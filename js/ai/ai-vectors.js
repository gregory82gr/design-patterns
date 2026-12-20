(function () {
  DPS.registerPattern({
    id: 'ai-vectors', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 14,
    name: 'Vectors: arrows made of numbers',
    tagline: 'A list of numbers is also an arrow. Arrows have a length and a direction, and you can add and subtract them.',
    lesson: {
      why: `<p>When AI people say \u201Cvector\u201D, they mean the list of numbers from the last lesson. The word matters because a vector can be pictured as an <b>arrow</b>, and arrows give us two things we will use all the time: a <b>direction</b> (which way it points) and a <b>length</b> (how far it reaches).</p>
<p>With arrows we can also do arithmetic: add two of them, or find the arrow between two points. That is how \u201Cking \u2212 man + woman = queen\u201D will make sense later. Everything in this lesson happens in a 3D space you can turn with your finger.</p>`,
      before: ['ai-numbers'],
      concepts: [
        {
          title: 'A list of numbers is an arrow',
          picture: `<p>A treasure map says: \u201CFrom the old tree, walk 3 steps east, 2 steps north, then climb 4 meters.\u201D Those three numbers are not a place by themselves; they are a <em>trip</em>. Draw the trip as one straight arrow from the tree to the treasure.</p>`,
          guide: { title: 'How to use this 3D space (start here)', see: 'A 3D space whose center is the point <b>(0, 0, 0)</b>, the start. The violet arrow <b>v</b> goes from the center to the point given by the three sliders. Dashed lines drop from its tip to the floor, so you can read each number.', play: ['Move <b>x</b> only: the arrow swings right and left.', 'Move <b>z</b> to −4: the arrow now points down, below the center.', 'Set all three sliders to <b>0</b>: the arrow disappears, because a trip of zero steps goes nowhere.', 'Drag the picture to turn it and look at the arrow from the side.'], keep: 'Three numbers can be read as a place (where the tip is) or as an arrow (how to get there from the center). It is the same list either way. The arrow view lets us talk about where it points and how long it is.' },
          see: { widget: 'vector3d' },
          name: `<p>A <dfn>vector</dfn> is an ordered list of numbers, pictured as an arrow from the origin. Each number is a <dfn>component</dfn>: how far the arrow reaches along one axis. A vector of three numbers lives in 3D; we write it <code>v = (3, 2, 4)</code>.</p>`
        },
        {
          title: 'Length and direction',
          picture: `<p>\u201CThe station is 2 km to the north-east.\u201D That sentence has two parts: <b>how far</b> (2 km) and <b>which way</b> (north-east). Someone walking 4 km north-east goes the same way, just twice as far.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Arrow</th><th>Length</th><th>Direction</th></tr></thead><tbody>
<tr><td><code>(1, 1, 1)</code></td><td>1.73</td><td rowspan="3">all the same: up, right and back in equal parts</td></tr>
<tr><td><code>(2, 2, 2)</code></td><td>3.46</td></tr>
<tr><td><code>(4, 4, 4)</code></td><td>6.93</td></tr>
<tr><td><code>(0, 0, 3)</code></td><td>3</td><td>straight up</td></tr>
<tr><td><code>(0, 0, \u22123)</code></td><td>3</td><td>straight down: same length, opposite way</td></tr>
</tbody></table></div>
<p class="small">Try them in the space above. Doubling every number doubles the length and keeps the direction. Flipping every sign keeps the length and turns the arrow around.</p>` },
          name: `<p>The <dfn>length</dfn> of a vector (also called its <dfn>magnitude</dfn> or <dfn>norm</dfn>) is how far the arrow reaches. Its <dfn>direction</dfn> is where it points, whatever its length. Multiplying every number by the same amount is <dfn>scaling</dfn>: it changes the length and keeps the direction. For AI, the direction will turn out to matter much more than the length.</p>`
        },
        {
          title: 'Adding arrows: one trip after another',
          picture: `<p>You walk from home to the bakery, then from the bakery to the park. The two legs together take you from home to the park. The straight arrow from home to the park is the <em>sum</em> of the two legs.</p>`,
          guide: { see: 'Arrow <b>a</b> (violet) starts at the center. Arrow <b>b</b> (blue) starts where a ends. The green arrow <b>a+b</b> goes straight from the start to where you end up. Faint lines show b starting from the center, to make the parallelogram.', play: ['Watch the numbers under the picture: each one is the sum of the matching numbers of a and b.', 'Set <b>b</b> to (0, 0, 0): the sum is just a.', 'Set b to the opposite of a, for example a = (3, 0, 1) and b = (−3, 0, −1): the sum is (0, 0, 0), you are back home.', 'Turn the space: the green arrow always closes the triangle.'], keep: 'Adding vectors means adding them number by number: (3, 0, 1) + (0, 3, 2) = (3, 3, 3). In the picture it means \u201Cdo one trip, then the other\u201D. The order doesn\u2019t matter: a + b and b + a end in the same place.' },
          see: { widget: 'vecadd', opts: { mode: 'add' } },
          name: `<p><dfn>Vector addition</dfn> adds two vectors component by component. Both vectors must have the same number of components, because each number belongs to one axis. The result is a new vector of the same size.</p>`
        },
        {
          title: 'Subtracting arrows: the step between two points',
          picture: `<p>You know where your home is and where your office is, each measured from the town square. The trip from home to the office is \u201Coffice minus home\u201D: subtract the two positions and you get the arrow from one to the other.</p>`,
          guide: { see: 'Two arrows from the center: <b>a</b> (violet) and <b>b</b> (blue). The green arrow <b>b−a</b> goes from the tip of a to the tip of b.', play: ['Keep the starting values and read the result: b − a is the step that turns a into b.', 'Make a and b equal: the green arrow disappears. No difference, no step.', 'Change only one number of b, say x: only the x part of the difference changes.'], keep: 'b − a is the arrow from a to b. It answers \u201Cwhat do I have to add to a to get b?\u201D. This is the key to word arithmetic: the step from man to woman can be added to king.' },
          see: { widget: 'vecadd', opts: { mode: 'sub', a: [2, 1, 1], b: [1, 3, 3] } },
          name: `<p><dfn>Vector subtraction</dfn> subtracts component by component. The result <code>b \u2212 a</code> is the <dfn>difference vector</dfn>: it points from a to b, and its length is the distance between them. We will use that distance in the next lesson to measure how alike two things are.</p>`
        }
      ],
      hood: [
        {
          title: 'The length of an arrow: Pythagoras in 3D',
          html: `<p>In 2D, an arrow (3, 4) is the long side of a right triangle with sides 3 and 4, so its length is \u221A(3\u00B2 + 4\u00B2) = \u221A25 = 5.</p>
<p>In 3D you apply the same rule once more, for the height:</p>
<p class="formula">|v| = \u221A(x\u00B2 + y\u00B2 + z\u00B2)</p>
<p>For v = (3, 2, 4): \u221A(9 + 4 + 16) = \u221A29 \u2248 <b>5.39</b>, the number the space above shows. With n numbers you add n squares; nothing else changes.</p>`
        },
        {
          title: 'Unit vectors: keeping only the direction',
          html: `<p>Divide every number of a vector by its length and you get a vector of length 1 pointing the same way, a <b>unit vector</b>. For (3, 0, 4), length 5, the unit vector is (0.6, 0, 0.8).</p>
<p>Many AI systems store embeddings already scaled to length 1 (\u201Cnormalized\u201D). Then only the direction is left, which is exactly what they want to compare.</p>`
        }
      ],
      dev: [
        'Adding and subtracting vectors is a loop over matching positions. Two vectors can only be combined if they have the same length (the same number of dimensions).',
        'In .NET, <code>System.Numerics.Tensors.TensorPrimitives</code> has fast versions: <code>Add</code>, <code>Subtract</code>, <code>Norm</code> (the length). They use the CPU\u2019s vector instructions, so they are much faster than a hand-written loop on long vectors.'
      ],
      code: `using System.Numerics.Tensors;

float[] a = [3f, 0f, 1f];
float[] b = [0f, 3f, 2f];
float[] sum = new float[3], diff = new float[3];

TensorPrimitives.Add(a, b, sum);        // (3, 3, 3)
TensorPrimitives.Subtract(b, a, diff);  // (-3, 3, 1): the step from a to b
float length = TensorPrimitives.Norm(a);  // about 3.16`,
      myths: [
        ['\u201CA vector is a special kind of number.\u201D', 'It is just a list of ordinary numbers. The arrow is a way to picture it.'],
        ['\u201CA longer arrow means a better or more important thing.\u201D', 'Not for comparing meanings. Two arrows pointing the same way describe the same kind of thing, whatever their lengths.']
      ],
      keep: [
        'A vector is an ordered list of numbers, pictured as an arrow from the center.',
        'Every vector has a length (how far) and a direction (which way). Scaling changes the length, not the direction.',
        'Add vectors number by number: one trip after the other.',
        'b \u2212 a is the arrow from a to b: the step that turns one into the other.'
      ],
      next: 'ai-similarity'
    },
    quiz: [
      { q: 'What is (3, 0, 1) + (0, 3, 2)?', options: ['(3, 3, 3)', '(3, 0, 2)', '(0, 0, 2)', '(6, 6, 6)'], answer: 0, explain: 'Add position by position: 3+0, 0+3, 1+2.' },
      { q: 'You double every number of a vector. What happens to the arrow?', options: ['Twice as long, same way', 'Same length, new direction', 'It turns around', 'It stays exactly the same'], answer: 0, explain: 'Scaling changes the length and keeps the direction.' },
      { q: 'What does b \u2212 a stand for in the picture?', options: ['The arrow from a to b', 'The arrow from b to a', 'The longer of the two', 'The center of the space'], answer: 0, explain: 'b \u2212 a is what you add to a to reach b, so it points from a to b.' },
      { q: 'Which arrow points exactly the opposite way to (2, 1, 3)?', options: ['(\u22122, \u22121, \u22123)', '(2, 1, \u22123)', '(4, 2, 6)', '(3, 1, 2)'], answer: 0, explain: 'Flipping every sign keeps the length and reverses the direction.' },
      { q: 'Why can\u2019t you add (1, 2) and (1, 2, 3)?', options: ['They have different sizes', 'One has negative numbers', 'Only 3D vectors can be added', 'The result would be too long'], answer: 0, explain: 'Each number belongs to one axis. A 2D and a 3D vector don\u2019t have matching positions.' },
      { q: 'What is the length of (3, 0, 4)?', options: ['5', '7', '12', '25'], answer: 0, explain: '\u221A(3\u00B2 + 0\u00B2 + 4\u00B2) = \u221A25 = 5.' }
    ]
  });
})();
