(function () {
  const { T, box, arrow, path } = DPS.fig;

  const grid = (() => {
    let s = '<g data-k="img">';
    const col = ['c-blue', 'c-amber', 'c-blue', 'c-rose', 'c-rose', 'c-blue', 'c-green', 'c-green', 'c-green'];
    for (let i = 0; i < 9; i++) s += `<rect class="fs ${col[i]}" x="${20 + (i % 3) * 32}" y="${24 + Math.floor(i / 3) * 32}" width="30" height="30" rx="3"/>`;
    return s + '</g>' + T(20, 136, 'photo: 9 patches', { cls: 'fsm fmuted', a: 'start' });
  })();
  const multimodal = {
    w: 480, h: 330, title: 'How a model reads a photo and a question together',
    svg: grid +
      box('patch', 140, 24, 320, 44, 'c-amber', 'Patch tokens: \u25A2\u25A2\u25A2\u25A2\u25A2\u25A2\u25A2\u25A2\u25A2', 'each piece becomes a vector') +
      box('text', 140, 80, 320, 44, 'c-blue', 'Text tokens: What is in this photo?') +
      arrow(116, 46, 138, 46) + arrow(300, 124, 300, 168) + path('M460,46 L472,46 L472,150 L400,150 L400,168', {}) +
      box('tf', 40, 170, 400, 56, 'c-violet', 'One Transformer', 'attention links pieces of the photo with words') +
      arrow(240, 226, 240, 252) +
      box('ans', 40, 254, 400, 50, 'c-green', '\u201CA small red house under the sun.\u201D'),
    parts: {
      img: ['The photo', 'The image is cut into small square <b>patches</b>, typically 14 to 16 pixels a side, so a photo becomes hundreds of pieces.'],
      patch: ['Patch tokens', 'A <b>vision encoder</b> turns each patch into a vector, the same kind of embedding a word gets. To the Transformer, a patch is just another token.'],
      text: ['Text tokens', 'Your question, tokenized as usual (the Tokens lesson).'],
      tf: ['One Transformer', 'Image tokens and text tokens go through the same layers. Attention lets \u201Cwhat is in this\u201D look at the patches with the roof and the walls.'],
      ans: ['The answer', 'Written one text token at a time, exactly as before. Images cost tokens too, often hundreds per picture.']
    },
    caption: 'Audio works the same way: short slices of sound become tokens.'
  };

  const art = [
    'yy..........',
    'yy..........',
    '.....rr.....',
    '....rrrr....',
    '...rrrrrr...',
    '..rrrrrrrr..',
    '...######...',
    '...#bb#b#...',
    '...#bb###...',
    '...###rr#...',
    '...###rr#...',
    'gggggggggggg'
  ];

  DPS.registerPattern({
    id: 'ai-beyond', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 16,
    name: 'Beyond the basic LLM',
    tagline: 'Mixture of experts, reasoning models, models that see, diffusion and open models: the variations you will hear about, in plain words.',
    lesson: {
      why: `<p>Model announcements are full of terms like \u201CMoE\u201D, \u201Creasoning\u201D, \u201Cmultimodal\u201D and \u201Copen weights\u201D. None of them replaces what you learned so far; each is a <b>variation</b> on the same Transformer and the same next-token loop. One short idea each, so that none of them stays a dark corner.</p>`,
      before: ['ai-attention', 'ai-training'],
      concepts: [
        {
          title: 'Mixture of experts: only some of the model works on each token',
          picture: `<p>A large hospital has fifty specialists, but you don\u2019t see all fifty. Reception reads your symptoms and sends you to two of them. The hospital knows a lot in total, yet each visit costs only two doctors\u2019 time.</p>`,
          guide: { see: 'A row of tokens, a router, and eight boxes for the eight experts. Lit boxes are the experts working on the selected token, with the share each contributes. Grey boxes are resting.', play: ['Tap <b>def</b>: two experts light up.', 'Tap <b>Paris</b>: a different pair works.', 'Tap each token and count: always 2 of 8.'], keep: 'The model contains a lot of knowledge (all eight experts), but for each token only a quarter of it does any work. That’s how mixture-of-experts models are large but still affordable to run.' },
          see: { widget: 'moe', opts: { tokens: [
            ['def', { 2: 0.7, 5: 0.3 }], ['sum', { 2: 0.55, 7: 0.45 }], ['(', { 5: 0.6, 2: 0.4 }],
            ['Paris', { 1: 0.65, 4: 0.35 }], ['is', { 3: 0.5, 6: 0.5 }], ['lovely', { 4: 0.6, 8: 0.4 }]
          ] } },
          seeAfter: '<p class="muted small">The experts are not neat topics like \u201Ccode\u201D or \u201Cgeography\u201D. The router learns its own split during training, and it is usually hard for people to name.</p>',
          name: `<p>In a <dfn>mixture of experts (MoE)</dfn> model, each feed-forward block is split into many <dfn>experts</dfn>, and a small <dfn>router</dfn> chooses a few of them for each token. The model has many <em>total</em> parameters but uses only some <em>active</em> parameters per token. Mixtral 8x7B, for example, has 8 experts per layer, uses 2 for each token, and about 13 billion of its roughly 47 billion parameters are active at a time. More knowledge for the price of a smaller model.</p>`
        },
        {
          title: 'Reasoning models: think before you answer',
          picture: `<p>Asked a tricky puzzle, you can blurt out the first answer that comes to mind, or grab scrap paper and work it out. The scrap paper takes longer, and it is much more often right.</p>`,
          guide: { see: 'A classic trick question and a button that reveals two answers: one given straight away, one worked out step by step.', play: ['Read the question and answer it in your head, quickly, before anything else.', 'Press <b>Show both answers</b>.', 'Compare your answer with the fast one and with the step-by-step one.'], keep: 'The quick answer “feels right” and is wrong; writing the steps catches the mistake. Reasoning models do the step-by-step part on their own, as extra tokens before the answer, which costs time and money but fixes many mistakes.' },
          see: { widget: 'think', opts: {
            q: 'A bat and a ball cost 1.10 euros together. The bat costs 1.00 euro more than the ball. How much is the ball?',
            fast: '<b>0.10 euros.</b> Feels right, and it is wrong: then the bat would be 1.10 and the total 1.20.',
            steps: ['Call the ball x. The bat is x + 1.00.', 'Together: x + (x + 1.00) = 1.10.', 'So 2x = 0.10, and x = 0.05.', 'Check: 0.05 + 1.05 = 1.10. \u2713'],
            slow: '<b>0.05 euros.</b>'
          } },
          name: `<p>A <dfn>reasoning model</dfn> writes a long chain of intermediate steps, its <dfn>reasoning tokens</dfn> or \u201Cthinking\u201D, before the final answer. It is the same next-token loop, trained further with reinforcement learning on problems whose answers can be checked (math, code, logic). They are better at multi-step problems, but slower and costlier, since the thinking tokens are billed as output. Prompting any model to work step by step, <dfn>chain-of-thought</dfn>, is the older, lighter version of the same idea (Level 1).</p>`
        },
        {
          title: 'Multimodal models: pictures and sound become tokens too',
          picture: `<p>Cut a photo into a grid of puzzle pieces and describe each piece with a short code. Now a reader who only understands codes can \u201Cread\u201D the picture, piece by piece, alongside the words of your question.</p>`,
          see: { figure: multimodal },
          name: `<p>A <dfn>multimodal model</dfn> accepts more than one kind of input, typically text plus images, and sometimes audio or video. Images are cut into <dfn>patches</dfn>, each turned into an embedding, and processed by the same Transformer as the text. For you as a developer: you can send a screenshot or a scanned invoice with your question, and images count against the context window and the bill.</p>`
        },
        {
          title: 'Diffusion: how images are generated',
          picture: `<p>A sculptor said the statue was already inside the marble: he only removed what didn\u2019t belong. A diffusion model starts with a block of random noise and, step by step, removes the noise that doesn\u2019t belong to \u201Ca small house under the sun\u201D.</p>`,
          guide: { see: 'A small square picture made of colored cells, and a slider for how much <b>noise</b> is left. At 10 the picture is pure random gray; at 0 it is finished.', play: ['Press <b>Denoise step by step</b> and watch the picture appear.', 'Drag the slider yourself from 10 to 0, slowly. Around 6 or 5 you can already guess the shape.', 'Notice that the whole picture sharpens at once, not row by row.'], keep: 'An image generator starts from noise and removes a little at each step, guided by the prompt. A text model writes one token after another; a diffusion model refines the whole picture together.' },
          see: { widget: 'diffusion', opts: { art } },
          name: `<p>A <dfn>diffusion model</dfn> learns by watching real images being buried in noise, and learning to undo one small step of it. To generate, it starts from pure noise and denoises many times, guided by the text prompt (through an embedding of it). Most image and video generators work this way. Unlike an LLM, it refines the <em>whole</em> picture at every step instead of producing it piece by piece.</p>`
        },
        {
          title: 'Open and closed, big and small',
          picture: `<p>You can take a taxi (someone else\u2019s car, pay per ride) or own a car (yours, you maintain it). Both get you there; which is better depends on how often you drive, where, and how much control you want.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th></th><th>Hosted model (API)</th><th>Open-weight model</th></tr></thead><tbody>
<tr><td><b>Where it runs</b></td><td>The provider\u2019s servers</td><td>Your machine or your cloud</td></tr>
<tr><td><b>Pay</b></td><td>Per token</td><td>For the hardware</td></tr>
<tr><td><b>Strengths</b></td><td>Usually the most capable; nothing to operate</td><td>Data stays with you; full control; works offline</td></tr>
<tr><td><b>Examples</b></td><td>GPT, Claude, Gemini</td><td>Llama, Mistral, Qwen, Gemma (run with tools such as Ollama)</td></tr>
</tbody></table></div>` },
          name: `<p><dfn>Open-weight</dfn> models publish their parameters so anyone can run them. <dfn>Small language models</dfn> (a few billion parameters) are often made by <dfn>distillation</dfn>, training a small model to imitate a large one, and shrunk further by <dfn>quantization</dfn>, storing each weight with fewer bits. For many focused tasks a small model is fast, cheap and good enough. Because .NET code talks to all of them through the same interface (Level 1), switching is a configuration change.</p>`
        }
      ],
      dev: [
        'MoE and dense models are called exactly the same way; the difference is in price and speed.',
        'Use a reasoning model for multi-step problems (planning, tricky code, math), and a fast model for simple, high-volume tasks. Routing between them is a Level 2 pattern.',
        'Multimodal input lets you send images with a prompt; resize them first, since image tokens cost money.',
        'Keep the model name in configuration, not in code. New models appear every few months.'
      ],
      myths: [
        ['\u201CA reasoning model really thinks like a person.\u201D', 'It produces more tokens before answering, and training made those tokens useful. It can still reason its way to a wrong answer.'],
        ['\u201CAn MoE model is several separate models.\u201D', 'It is one model whose feed-forward blocks are split into experts; attention and everything else is shared.'],
        ['\u201CImage generators and chatbots are the same thing.\u201D', 'Chatbots are autoregressive Transformers; most image generators are diffusion models. They share ideas (embeddings, attention) but generate differently.']
      ],
      keep: [
        'Mixture of experts: a router sends each token to a few experts, so only part of a big model runs.',
        'Reasoning models write intermediate steps before answering: better on hard problems, slower and costlier.',
        'Multimodal models turn images and audio into tokens and read them with the same Transformer.',
        'Diffusion models generate images by removing noise step by step, guided by the prompt.',
        'Open-weight and small models trade some capability for control, privacy and cost.'
      ],
      next: 'ai-checkpoint'
    },
    quiz: [
      { q: 'What does the router in a mixture-of-experts model do?', options: ['Sends each token to a few experts', 'Sends each question to another company', 'Splits the text into tokens', 'Chooses the answer\u2019s language'], answer: 0, explain: 'The router picks a small number of experts per token, so only part of the model runs each time.' },
      { q: 'Why is an MoE model cheaper to run than a dense model of the same total size?', options: ['Only some parameters are active per token', 'It skips the attention step entirely', 'It uses a much smaller vocabulary', 'It never uses graphics cards'], answer: 0, explain: 'Total parameters are many; active parameters per token are few. Work is proportional to the active ones.' },
      { q: 'What makes a reasoning model different?', options: ['It writes intermediate steps before answering', 'It uses a completely new architecture', 'It has no knowledge cutoff at all', 'It answers in under a millisecond'], answer: 0, explain: 'It is the same kind of model, trained to produce useful thinking tokens first.' },
      { q: 'How does a multimodal model read a photo?', options: ['As patches turned into tokens', 'By converting it to a text description first', 'Pixel by pixel as letters', 'It sends the photo to a person'], answer: 0, explain: 'The image is cut into patches; each becomes an embedding the Transformer handles like a token.' },
      { q: 'How does a diffusion model create an image?', options: ['It removes noise step by step', 'It copies the closest training image', 'It writes the pixels left to right', 'It draws shapes from a fixed library'], answer: 0, explain: 'It starts from random noise and denoises it many times, guided by the prompt.' },
      { q: 'Why might a company choose an open-weight model?', options: ['To keep data on its own servers', 'Because it is always the most capable', 'Because it never makes mistakes', 'Because it needs no hardware at all'], answer: 0, explain: 'Running the model yourself gives control and privacy; the trade-off is operating the hardware.' }
    ]
  });
})();
