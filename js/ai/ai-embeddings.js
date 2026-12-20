(function () {
  const strip = (word, vals) => `<div class="vec-row"><span class="vec-word">${word}</span><span class="vec-cells">${vals.map(v => `<i style="--v:${v}" title="${v.toFixed(2)}"></i>`).join('')}<span class="vec-more">\u2026 1,536 numbers</span></span></div>`;
  const vals = s => { let x = s; return Array.from({ length: 14 }, () => { x = (x * 9301 + 49297) % 233280; return +(x / 233280 * 2 - 1).toFixed(2); }); };
  const near = (a, d) => a.map((v, i) => +Math.max(-1, Math.min(1, v + (vals(d)[i] * 0.18))).toFixed(2));
  const dog = vals(11), cat = near(dog, 5), car = vals(97);

  DPS.registerPattern({
    id: 'ai-embeddings', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 1, minutes: 15,
    name: 'Embeddings: meaning as numbers',
    tagline: 'How a computer can tell that \u201Cpuppy\u201D is close to \u201Cdog\u201D and far from \u201Cbus\u201D: by giving every piece of text a place on a map.',
    lesson: {
      why: `<p>Computers compare numbers easily and meanings not at all. <b>Embeddings</b> bridge that gap: they turn text into numbers in such a way that similar meanings get similar numbers. They are the first thing an LLM does with your tokens, and they are the engine of search by meaning, which is the heart of RAG in Level 2.</p>`,
      before: ['ai-tokens', 'ai-similarity'],
      concepts: [
        {
          title: 'Meaning as a place on a map',
          picture: `<p>In a supermarket, nobody tells you that apples and bananas are related: you see it, because they sit on the same shelf, while the bicycle pumps are three aisles away. Now imagine a map where <em>every word</em> has a spot, placed so that related words are neighbors.</p>`,
          seeText: '<p>A map of 16 words. Read the short guide first, then try the suggested pairs, then explore on your own.</p>',
          see: { widget: 'embedmap', opts: {} },
          name: `<p>An <dfn>embedding</dfn> is a list of numbers that places a piece of text in a \u201Cmeaning space\u201D. Texts with similar meanings get nearby positions. No one places the words by hand: an <dfn>embedding model</dfn> learns the positions from huge amounts of text, from the simple fact that words used in similar sentences tend to mean similar things.</p>`
        },
        {
          title: 'Not two numbers, but hundreds',
          picture: `<p>Describe a friend with just two numbers, say height and age, and many people will look alike. Add how much they like football, coffee, jazz, mountains... With a thousand such sliders you can tell almost anyone apart. More numbers, finer distinctions.</p>`,
          see: { html: `<div class="vec-box">${strip('dog', dog)}${strip('puppy', cat)}${strip('car', car)}</div><p class="small muted">Each square is one number (blue below zero, orange above). \u201Cdog\u201D and \u201Cpuppy\u201D have similar patterns; \u201Ccar\u201D does not. The values are illustrative.</p>` },
          name: `<p>Each number is a <dfn>dimension</dfn>, and the whole list is a <dfn>vector</dfn>. Real embeddings have from a few hundred to a few thousand dimensions (1,536 is a common size). Individual dimensions rarely mean anything a person could name; the meaning is in the overall pattern. Inside an LLM, the very first step turns every token id into such a vector.</p>`
        },
        {
          title: 'Similar means \u201Cpointing the same way\u201D',
          picture: `<p>Two hikers stand at the same spot and point. If they point at the same mountain, their arms are almost parallel. If they point at different mountains, there is an angle between them. The smaller the angle, the more they agree.</p>`,
          guide: { title: 'How to use this 3D word space (start here)', see: 'Seven words placed in a 3D space, like the fruits in Circle 0. To make it readable we gave the three directions names: <b>royal</b>, <b>female</b> and <b>animal</b>. Tap two words and you get an arrow to each, with their angle and cosine similarity.', play: ['Tap <b>dog + puppy</b>: almost the same direction, cosine close to 1.', 'Tap <b>king + queen</b>: both royal, they differ only in the \u201Cfemale\u201D direction. A fairly small angle, cosine about 0.8.', 'Tap <b>king + dog</b>: a wide angle, low similarity. One is royal, the other an animal.', 'Press <b>king − man + woman</b>. The violet arrow starts at king and takes away man: what is left is \u201Croyalty\u201D. The green arrow adds woman, and lands exactly on <b>queen</b>.', 'Drag the space to turn it. Look from the <b>Top</b>: man → woman and king → queen are the same step, side by side.'], keep: 'Words are vectors, so you can compare them (angle, cosine) and do arithmetic with them (adding and subtracting arrows, from Circle 0). A direction in the space can stand for an idea, here \u201Cfemale version of\u201D. Real models learn hundreds of such directions without names.' },
          see: { widget: 'words3d' },
          seeAfter: '<p>The step from <b>man</b> to <b>woman</b> is the same arrow as the step from <b>king</b> to <b>queen</b>. That is what lets the arithmetic work. In a real model the directions are found by training, not named by people, and the result lands <em>near</em> queen rather than exactly on it.</p>',
          name: `<p>The usual way to compare two embeddings is the <dfn>cosine similarity</dfn> you met in Circle 0: a score from \u22121 to 1 that measures how closely the two arrows point the same way. About 1 means \u201Cvery similar\u201D, around 0 means \u201Cunrelated\u201D. It is the measure search engines use to rank results by meaning.</p>`
        },
        {
          title: 'Whole sentences have a place too',
          picture: `<p>A librarian who has read every book can shelve a new one next to the books it is <em>about</em>, even if it uses completely different words. \u201CI forgot my login\u201D and \u201CHow do I reset my password?\u201D share almost no words, but they belong on the same shelf.</p>`,
          see: { html: '<p class="nw-text"><b>Question:</b> How do I reset my password?</p>', bars: [['\u201CI forgot my login\u201D', 0.89], ['\u201CChange your account email\u201D', 0.61], ['\u201CPassword rules for new users\u201D', 0.58], ['\u201COur office opens at 9\u201D', 0.08]], after: '<p class="small muted">Similarity of the question to four help articles (illustrative values). The best match shares only the word \u201Cmy\u201D with the question.</p>' },
          name: `<p>Embedding models also turn whole sentences, paragraphs or documents into one vector. Ranking texts by the similarity of their vectors is <dfn>semantic search</dfn> (search by meaning, not by matching words). Store the vectors in a <dfn>vector database</dfn> and you have the retrieval half of RAG, which Level 2 builds step by step.</p>`
        }
      ],
      hood: [
        {
          title: 'Cosine similarity, with numbers',
          html: `<p>For two vectors <b>A</b> and <b>B</b>:</p>
<p class="formula">cos(\u03B8) = (A \u00B7 B) \u00F7 (|A| \u00D7 |B|)</p>
<ul><li><b>A \u00B7 B</b> (the dot product): multiply matching numbers and add them up.</li><li><b>|A|</b> (the length): the square root of the sum of squares, like Pythagoras.</li></ul>
<p>Our toy map puts <b>dog</b> at (110, 90) and <b>puppy</b> at (85, 78):</p>
<ul><li>A \u00B7 B = 110\u00D785 + 90\u00D778 = 9,350 + 7,020 = <b>16,370</b></li>
<li>|dog| = \u221A(110\u00B2 + 90\u00B2) = \u221A20,200 \u2248 <b>142.1</b>; |puppy| = \u221A(85\u00B2 + 78\u00B2) = \u221A13,309 \u2248 <b>115.4</b></li>
<li>cos(\u03B8) = 16,370 \u00F7 (142.1 \u00D7 115.4) \u2248 <b>0.998</b>: almost the same direction.</li></ul>
<p>With 1,536 dimensions the recipe is identical, just with 1,536 multiplications. Dividing by the lengths means only the <em>direction</em> counts, not how long the arrow is.</p>`
        },
        {
          title: 'Vector arithmetic: king \u2212 man + woman',
          html: `<p>Subtracting vectors gives the arrow from one point to another. In the toy 3D space (royal, female, animal), king = (8, 1, 1), man = (3, 1, 1), woman = (3, 8, 1):</p>
<p class="formula">king \u2212 man + woman = (8 \u2212 3 + 3, 1 \u2212 1 + 8, 1 \u2212 1 + 1) = (8, 8, 1) = queen</p>
<p>In real embeddings the result is not exactly \u201Cqueen\u201D, only closer to it than to any other word. This result, from the word2vec paper (2013), was the first striking sign that embeddings capture relations, not just similarity.</p>`
        }
      ],
      dev: [
        'You get embeddings from an <b>embedding model</b>, a different (and much cheaper) model than the chat model. Providers offer both.',
        'Only compare vectors made by the <b>same</b> embedding model. Vectors from two models live in different spaces.',
        'In .NET, <code>Microsoft.Extensions.AI</code> defines <code>IEmbeddingGenerator</code>, and <code>System.Numerics.Tensors</code> computes the similarity fast.',
        'Store vectors once and reuse them: re-embedding a large document set costs time and money.'
      ],
      code: `using Microsoft.Extensions.AI;
using System.Numerics.Tensors;

static async Task<float> SimilarityAsync(
    IEmbeddingGenerator<string, Embedding<float>> generator, string x, string y)
{
    ReadOnlyMemory<float> a = await generator.GenerateVectorAsync(x);
    ReadOnlyMemory<float> b = await generator.GenerateVectorAsync(y);
    return TensorPrimitives.CosineSimilarity(a.Span, b.Span);
}

// "How do I reset my password?" vs "I forgot my login"  -> high
// "How do I reset my password?" vs "Our office opens at 9" -> low`,
      codeNote: 'The generator comes from your provider\u2019s package (OpenAI, Azure OpenAI, Ollama and others implement the same interface). Level 1 shows how to register it.',
      myths: [
        ['\u201CEach number means something, like \u2018is an animal\u2019.\u201D', 'Almost never. The meaning is spread across all the numbers together, which is why we look at similarity rather than at single dimensions.'],
        ['\u201CSimilar means the same.\u201D', '\u201CHot\u201D and \u201Ccold\u201D are often close, because they appear in the same kinds of sentences. Similarity means \u201Cused alike\u201D, which is not always \u201Cmeans alike\u201D.']
      ],
      keep: [
        'An embedding is a list of numbers (a vector) that places text in a meaning space.',
        'Similar meanings sit close together; cosine similarity measures how closely two vectors point the same way.',
        'Real embeddings have hundreds or thousands of dimensions, learned from text, not set by hand.',
        'Sentences and documents have embeddings too: that is how search by meaning, and later RAG, works.'
      ],
      next: 'ai-llm'
    },
    quiz: [
      { q: 'What is an embedding?', options: ['A list of numbers that places text by meaning', 'A compressed copy of the original text', 'The id number of a token in the vocabulary', 'A rule that links two words with a synonym'], answer: 0, explain: 'An embedding is a vector: numbers chosen so that similar meanings end up close together.' },
      { q: 'Two texts have a cosine similarity of 0.95. What does that suggest?', options: ['They are very similar in meaning', 'They share 95% of their letters', 'One is 95% as long as the other', 'They are unrelated to each other'], answer: 0, explain: 'Cosine similarity near 1 means the vectors point almost the same way, so the meanings are close.' },
      { q: 'Why do real embeddings use hundreds of dimensions instead of two?', options: ['More numbers can capture finer differences', 'Screens can only draw that many points', 'Each dimension stores one letter of a word', 'Two dimensions are too slow to compare'], answer: 0, explain: 'Like describing a person with many sliders, more dimensions leave room for many kinds of similarity at once.' },
      { q: '\u201CI forgot my login\u201D and \u201CHow do I reset my password?\u201D share almost no words. How can a search still match them?', options: ['Their embeddings are close in meaning space', 'The search ignores the question entirely', 'Both sentences contain the letter \u201Cg\u201D', 'The words are matched by their length'], answer: 0, explain: 'Semantic search compares embeddings, so texts about the same thing match even with different words.' },
      { q: 'You embed your documents with model A and the user\u2019s question with model B. What goes wrong?', options: ['The vectors live in different spaces', 'Nothing, any two vectors compare fine', 'The documents become shorter', 'The question is turned into tokens twice'], answer: 0, explain: 'Each embedding model has its own space. Only compare vectors from the same model.' },
      { q: 'Where do embeddings appear inside an LLM?', options: ['Each token id is turned into a vector first', 'Only at the very end, to check the answer', 'Nowhere, LLMs only use token ids', 'Only when you upload a document'], answer: 0, explain: 'The model\u2019s first step looks up a vector for every token id; everything after works on those vectors.' }
    ]
  });

})();
