(function () {
  DPS.registerPattern({
    id: 'ai-dimensions', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 0, minutes: 12,
    name: 'From 3 to 1,000 dimensions',
    tagline: 'We can only draw three directions, but the math doesn\u2019t care. The same distance, angle and dot product work with a thousand numbers.',
    lesson: {
      why: `<p>Real AI models describe a word or a sentence with hundreds or thousands of numbers, not three. That sounds impossible to imagine, and it is: nobody can picture 1,000 directions.</p>
<p>The good news is that you don\u2019t have to. Everything you did in 3D, measuring length, distance, angle and dot product, is a recipe that works one number at a time. More numbers just means a longer recipe. This lesson shows why, and why flat pictures of these spaces are only shadows.</p>`,
      before: ['ai-similarity'],
      concepts: [
        {
          title: 'A fourth number: we run out of directions',
          picture: `<p>A recipe card can have three lines or thirty. A form can ask ten questions. Nobody worries that a form with ten questions \u201Ccan\u2019t be drawn\u201D: it is just a longer list. Space works the same way: after the third direction we can\u2019t draw any more, but we can keep writing numbers.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Fruit</th><th>sweet</th><th>crunchy</th><th>big</th><th>juicy</th><th>price</th></tr></thead><tbody>
<tr><th>apple</th><td>6</td><td>9</td><td>4</td><td>6</td><td>2</td></tr>
<tr><th>pear</th><td>7</td><td>6</td><td>4</td><td>8</td><td>3</td></tr>
<tr><th>carrot</th><td>3</td><td>9</td><td>3</td><td>3</td><td>1</td></tr>
</tbody></table></div>
<p class="small">With five features, each fruit is a point in a <b>5D</b> space. We can\u2019t draw it, but the distance from apple to pear is still \u221A(1\u00B2 + 3\u00B2 + 0\u00B2 + 2\u00B2 + 1\u00B2) = \u221A15 \u2248 <b>3.9</b>, and from apple to carrot \u221A(3\u00B2 + 0\u00B2 + 1\u00B2 + 3\u00B2 + 1\u00B2) = \u221A20 \u2248 <b>4.5</b>. In 3D, apple was equally close to both. The two extra numbers (juicy, price) tell us that apple is more like a pear.</p>` },
          name: `<p>A space with n axes is an <dfn>n-dimensional space</dfn>, and a vector with n numbers lives in it. Every formula you met in 3D becomes \u201Cdo this for each of the n positions, then add up\u201D. Nothing new has to be learned, only repeated.</p>`
        },
        {
          title: 'Same math, more numbers',
          picture: `<p>Two people answer a quiz about their taste in films. With one question (\u201Cdo you like action?\u201D) many people look the same. With eight questions, you start to see who is really like whom.</p>`,
          guide: { see: 'Two films, chosen with the two menus, each described by <b>8 numbers</b>: how much action, comedy, romance and so on. Violet bars belong to the first film, blue bars to the second. The slider says how many of the 8 numbers we use; faded rows are left out.', play: ['Start with <b>Star Battle</b> and <b>Moon Rescue</b>: two space adventures, similarity close to 1.', 'Change the second film to <b>Love in Paris</b>: the bars disagree and the score drops a lot.', 'Pick <b>Star Battle</b> and <b>Haunted House</b>, then drag the slider down to <b>1</b>. Using only \u201Caction\u201D, every film scores 1.00 with every other: one number can\u2019t show how they differ.', 'Slide back up to 8 and watch the score settle to its real value.'], keep: 'Cosine similarity with 8 numbers works exactly like in 3D, just with 8 multiplications. More numbers give a finer, more honest picture of how alike two things are. This is why AI models use hundreds of numbers.' },
          see: { widget: 'manydims' },
          name: `<p>Each extra number adds a dimension in which things can differ. A space with many dimensions is called <dfn>high-dimensional</dfn>. The number of values in each vector is its <dfn>dimensionality</dfn>; an embedding model\u2019s documentation always tells you this number, because your database must store vectors of exactly that size.</p>`
        },
        {
          title: 'How many numbers real models use',
          picture: `<p>A short profile on a dating site might have 20 questions. A detailed personality test has 200. The more questions, the finer the description, but also the more storage and work for every comparison.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>What</th><th>Typical numbers per vector</th></tr></thead><tbody>
<tr><td>Our fruits</td><td>3</td></tr>
<tr><td>Our films</td><td>8</td></tr>
<tr><td>Small embedding models (fast, run on a laptop)</td><td>384 to 768</td></tr>
<tr><td>Common cloud embedding models</td><td>1,024 to 3,072</td></tr>
<tr><td>Inside a large LLM, one vector per token</td><td>4,096 to 16,384 or more</td></tr>
</tbody></table></div>
<p class="small muted">Rough ranges, as of 2026. Each model\u2019s page states its exact size.</p>` },
          name: `<p>In a model, the size of these vectors is the <dfn>embedding dimension</dfn> (inside an LLM it is also called the <dfn>hidden size</dfn>). Unlike our fruit features, the numbers have no names: the model learns them by itself, and the meaning lives in the pattern of all of them together.</p>`
        },
        {
          title: 'Pictures of many dimensions are shadows',
          picture: `<p>Hold your hand in front of a lamp and make a shadow on the wall. A 3D hand becomes a flat shape. Some things are kept (the outline), some are lost (which finger is in front). A shadow can make two different shapes look the same.</p>`,
          see: { html: `<div class="shadow-grid"><div><b>In 3D</b><p>apple (6, <b>9</b>, 4) and peach (6, <b>2</b>, 4) are 7 apart.</p></div><div><b>In the Front view (2D)</b><p>The crunchy number is dropped. Both become (6, 4): they overlap.</p></div></div>
<p class="small">You saw this in the first lesson. Every 2D \u201Cmap of words\u201D you will see, in this course or online, is such a shadow of a space with hundreds of dimensions. Words that look close on the map might be far apart in the real space, and the other way round.</p>` },
          name: `<p>Squeezing many dimensions into two or three so that people can look at them is <dfn>dimensionality reduction</dfn>. Common methods are called PCA, t-SNE and UMAP. They are great for getting a feel for the data, but the real comparisons should always be made with the full vectors.</p>`
        }
      ],
      hood: [
        {
          title: 'The formulas with n numbers',
          html: `<p>Write the vectors as a = (a\u2081, a\u2082, \u2026, a\u2099) and b = (b\u2081, \u2026, b\u2099). The \u03A3 sign means \u201Cadd up for every position i from 1 to n\u201D:</p>
<p class="formula">a \u00B7 b = \u03A3 a\u1D62 b\u1D62</p>
<p class="formula">|a| = \u221A(\u03A3 a\u1D62\u00B2)</p>
<p class="formula">distance = \u221A(\u03A3 (a\u1D62 \u2212 b\u1D62)\u00B2)</p>
<p>The cosine is still (a \u00B7 b) \u00F7 (|a| \u00D7 |b|). For a 1,536-number embedding, one cosine is about 4,600 multiplications: nothing for a computer, which can do billions per second.</p>`
        },
        {
          title: 'A strange fact about high dimensions',
          html: `<p>In very many dimensions, randomly chosen arrows are almost always nearly at right angles to each other: their cosine is close to 0. So \u201Cunrelated\u201D is the normal state, and a cosine of 0.5 can already mean \u201Cclearly related\u201D. That is one more reason not to read cosine scores as percentages.</p>`
        }
      ],
      dev: [
        'Every vector you compare must come from the same model and have the same number of dimensions. Vectors from two different embedding models can\u2019t be compared, even if their sizes happen to match.',
        'Storage adds up: 1 million vectors of 1,536 <code>float</code>s is about 6 GB. Some models let you ask for shorter vectors to save space, at a small cost in quality.',
        'Don\u2019t trust a 2D picture of your embeddings for decisions. Measure with the full vectors.'
      ],
      myths: [
        ['\u201CYou need to imagine 1,000 dimensions to understand this.\u201D', 'Nobody can. You understand it by knowing that every formula works one number at a time, which you have already seen in 3D.'],
        ['\u201CEach of the 1,536 numbers means something specific, like \u2018is an animal\u2019.\u201D', 'Our toy examples name their axes; real models don\u2019t. Meaning is spread across many numbers at once.']
      ],
      keep: [
        'A vector can have any number of values. Each value is one dimension.',
        'Distance, dot product and cosine work the same with n numbers: repeat for each position, then add up.',
        'Real embeddings have hundreds to thousands of dimensions, and their numbers have no names.',
        'A 2D or 3D picture of such a space is a shadow: useful for a feel, misleading for decisions.'
      ],
      next: 'ai-probabilities'
    },
    quiz: [
      { q: 'How do you compute a dot product of two 1,000-number vectors?', options: ['Multiply each pair, then add all', 'You can\u2019t, it has to be drawn', 'Only the first three count', 'Add the two longest values'], answer: 0, explain: 'The recipe is the same as in 3D, repeated 1,000 times.' },
      { q: 'Why do AI models use hundreds of numbers instead of three?', options: ['To tell many more things apart', 'Because screens have many pixels', 'To make vectors easy to draw', 'Because three is not allowed'], answer: 0, explain: 'Each extra dimension is another way in which things can differ, so the description becomes finer.' },
      { q: 'Two words look close on a 2D map of embeddings. What can you be sure of?', options: ['Nothing, check the full vectors', 'They are nearly identical', 'They are always synonyms', 'They have the same tokens'], answer: 0, explain: 'A 2D map is a shadow. Close on the map does not guarantee close in the real space.' },
      { q: 'Can you compare vectors from two different embedding models?', options: ['No, each model has its own space', 'Yes, if both are normalized', 'Yes, cosine works for any pair', 'Only if both have the same name'], answer: 0, explain: 'Each model builds its own space. Only vectors from the same model are comparable.' },
      { q: 'What does dimensionality reduction do?', options: ['Squeezes many numbers into few', 'Adds dimensions to a vector', 'Removes duplicate vectors', 'Makes vectors more accurate'], answer: 0, explain: 'Methods like PCA, t-SNE and UMAP squeeze vectors into 2 or 3 numbers so people can look at them.' },
      { q: 'Using only the \u201Caction\u201D number, every pair of films scored 1.00. Why?', options: ['One number can\u2019t show direction', 'All films are action films', 'The slider stops working at 1', 'Cosine needs at least 8 numbers'], answer: 0, explain: 'With one positive number, every arrow points the same way. More numbers are needed to show different directions.' }
    ]
  });
})();
