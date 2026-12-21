(function () {
  const { T, box, arrow } = DPS.fig;
  const h = (...a) => DPS.h(...a);

  const net = (() => {
    const L = [[60, [60, 130, 200]], [240, [40, 100, 160, 220]], [420, [95, 165]]];
    let lines = '';
    for (let a = 0; a < 2; a++) L[a][1].forEach(y1 => L[a + 1][1].forEach(y2 => { lines += `<line class="fa nn-line" x1="${L[a][0]}" y1="${y1}" x2="${L[a + 1][0]}" y2="${y2}"/>`; }));
    const dots = (k, x, ys, c) => `<g data-k="${k}">` + ys.map(y => `<circle class="fs ${c}" cx="${x}" cy="${y}" r="16"/>`).join('') + '</g>';
    return {
      w: 480, h: 270, title: 'A tiny neural network',
      svg: `<g data-k="w">${lines}</g>` + dots('in', 60, L[0][1], 'c-blue') + dots('hid', 240, L[1][1], 'c-violet') + dots('out', 420, L[2][1], 'c-amber') +
        T(60, 252, 'input', { cls: 'fsm fbold' }) + T(240, 252, 'hidden layer', { cls: 'fsm fbold' }) + T(420, 252, 'output', { cls: 'fsm fbold' }) +
        T(150, 18, 'every line is a knob (a weight)', { cls: 'fsm fmuted' }),
      parts: {
        in: ['Inputs', 'Numbers go in. In an LLM these are the embedding numbers of the tokens.'],
        w: ['Weights', 'Each line multiplies the number passing along it by a <b>weight</b>. This tiny network has 20 of them. A large LLM has hundreds of billions. Together with a few other numbers (biases), they are the model\u2019s <b>parameters</b>.'],
        hid: ['Neurons', 'Each circle adds up what arrives, passes it through a simple bend (so the network can learn curves, not just straight lines) and sends it on.'],
        out: ['Outputs', 'Numbers come out. In an LLM: one score for every token in the vocabulary.']
      },
      caption: 'Training never changes the shape of the network, only the weights on the lines.'
    };
  })();

  const pipeline = {
    w: 480, h: 500, title: 'From raw text to a helpful assistant',
    svg: box('data', 40, 10, 400, 50, 'c-neutral', 'Trillions of tokens of text', 'web pages, books, code, articles') +
      arrow(240, 60, 240, 84) +
      box('pre', 40, 86, 400, 56, 'c-blue', '1 \u00B7 Pre-training', 'cover the next token, guess, check, adjust') +
      arrow(240, 142, 240, 166) +
      box('base', 110, 168, 260, 46, 'c-neutral', 'Base model', 'continues any text', { dash: true }) +
      arrow(240, 214, 240, 238) +
      box('sft', 40, 240, 400, 56, 'c-green', '2 \u00B7 Fine-tuning', 'thousands of example conversations') +
      arrow(240, 296, 240, 320) +
      box('rlhf', 40, 322, 400, 56, 'c-violet', '3 \u00B7 Learning from feedback (RLHF)', 'people pick the better of two answers') +
      arrow(240, 378, 240, 402) +
      box('chat', 90, 404, 300, 56, 'c-amber', 'Assistant model', 'follows instructions, helpful, careful') +
      T(240, 486, 'stage 1: months on thousands of chips \u00B7 stages 2\u20133: much smaller', { cls: 'fsm fmuted' }),
    parts: {
      data: ['Training data', 'A huge collection of text: for example, Meta reported more than 15 trillion tokens for Llama 3. It is cleaned and filtered, but it still contains mistakes and contradictions, and it stops at a date: the <b>knowledge cutoff</b>.'],
      pre: ['Pre-training', 'The model reads the text and, at every position, guesses the next token. Each wrong guess nudges billions of weights a tiny bit. No labels are needed: the text itself is the answer key. This stage is where almost all knowledge and language skill comes from, and almost all the cost.'],
      base: ['Base model', 'Very knowledgeable but not yet helpful. Ask it a question and it may continue with more questions, because that is what text on the web often does.'],
      sft: ['Fine-tuning', 'Training continues on a much smaller set of high-quality examples: an instruction and an ideal answer, written or checked by people. The model learns the <b>format</b> of being an assistant.'],
      rlhf: ['Learning from feedback', 'The model writes two answers; people say which is better (clearer, more correct, safer). A <b>reward model</b> learns those preferences, and the LLM is tuned to score well with it. Variants use AI feedback or written principles instead of only human ratings.'],
      chat: ['Assistant model', 'The model you call. Same architecture as the base model; different weights.']
    },
    caption: 'Tap each stage. Your own company can repeat stage 2 on its data; stage 1 is done only by large labs.'
  };

  /* Pick the better answer, as a human rater would. */
  DPS.ai.widgets.prefer = o => {
    const out = h('p', { class: 'muted small', 'aria-live': 'polite' });
    const choose = k => { out.innerHTML = k === o.better ? `<b>That\u2019s the usual human pick.</b> ${o.why}` : `<b>Most raters would pick the other one.</b> ${o.why}`; };
    return h('div', { class: 'ai-widget' }, h('p', { class: 'nw-text' }, h('b', null, 'Question: '), o.q),
      h('div', { class: 'two-col' }, ...o.answers.map((a, k) => h('div', { class: 'think-col' }, h('h4', null, `Answer ${'AB'[k]}`), h('p', null, a),
        h('button', { type: 'button', class: 'btn btn-sm', onclick: () => choose(k) }, `I prefer ${'AB'[k]}`)))), out);
  };

  DPS.registerPattern({
    id: 'ai-training', section: 'ai', kind: 'lesson', category: 'Foundations', level: 0, circle: 3, minutes: 18,
    name: 'How a model is trained',
    tagline: 'Billions of knobs, one simple rule for turning them, and three stages that turn a text predictor into an assistant.',
    lesson: {
      why: `<p>When someone says \u201Cwe fine-tuned a model\u201D, \u201Cthe model\u2019s knowledge cutoff is last year\u201D or \u201CRAG is cheaper than training\u201D, they are talking about this lesson. Knowing what each training stage gives a model, and what it can\u2019t, is how you decide later between prompting, RAG and fine-tuning.</p>`,
      before: ['ai-llm', 'ai-attention'],
      concepts: [
        {
          title: 'A model is billions of knobs',
          picture: `<p>A sound engineer\u2019s mixing desk has hundreds of knobs. Set them well and the band sounds great; set them badly and it\u2019s noise. Nobody sets them by reading a manual: they listen, adjust, listen again. Now imagine a desk with hundreds of billions of knobs.</p>`,
          see: { figure: net },
          name: `<p>A <dfn>neural network</dfn> is layers of simple units connected by <dfn>weights</dfn>. The weights (plus a few other numbers) are the <dfn>parameters</dfn>. When you hear \u201Ca 70B model\u201D, it means 70 billion parameters. The Transformer from the attention lesson is a neural network; its attention and feed-forward parts are full of these weights.</p>`
        },
        {
          title: 'Learning means walking downhill',
          picture: `<p>You are on a hillside in thick fog and want to reach the valley. You can\u2019t see it, but you can feel which way the ground slopes under your feet. Take a step downhill, feel again, take another step. Eventually you reach low ground.</p>`,
          guide: { see: 'A curve. Left to right is one knob of the model; up and down is how wrong the model is with that setting (the <b>error</b>). The red ball is the current setting. The best setting is the lowest point of the curve.', play: ['Press <b>Step</b> a few times: each step moves the ball downhill. The orange dots are where it has been.', 'Press <b>Run</b> and watch it settle. Does it reach the lowest valley, or stop in a smaller dip?', 'Press <b>Start over</b>, move <b>Step size</b> to 5 or more and press <b>Run</b>: the ball jumps across the valley or flies off.', 'Try <b>Start on the right</b>: from there the ball gets stuck in a different dip.'], keep: 'Training is this, repeated billions of times for billions of knobs at once: measure the error, feel which way is downhill, take a small step. Too big a step overshoots; and where you start can decide where you end up.' },
          see: { widget: 'descent' },
          seeAfter: '<p class="muted small">Notice two things. With a huge step the ball jumps right over the valley or off the hill. And from some starting points the ball settles in a small dip that is not the lowest point. Real training faces both problems, in billions of dimensions at once.</p>',
          name: `<p>The error is called the <dfn>loss</dfn>. The slope tells which way to turn each knob to reduce it; following it step by step is <dfn>gradient descent</dfn>. The step size is the <dfn>learning rate</dfn>. Training an LLM is gradient descent repeated billions of times, each step nudging every parameter a tiny bit.</p>`
        },
        {
          title: 'Stage 1: read everything (pre-training)',
          picture: `<p>A student covers the next word of a sentence with a finger, guesses it, uncovers it and learns from the mistake. Now imagine doing that for every word of a library the size of the internet. To guess well, the student must learn grammar, facts, styles and a good deal of reasoning along the way.</p>`,
          see: { figure: pipeline },
          name: `<p><dfn>Pre-training</dfn> is next-token prediction on a vast amount of text. It is <dfn>self-supervised</dfn>: the text provides its own answers, so no one has to label anything. The result is a <dfn>base model</dfn>. Because the data stops at some date, every model has a <dfn>knowledge cutoff</dfn>: it knows nothing about later events unless you put them in the prompt.</p>`
        },
        {
          title: 'Stage 2: learn to be an assistant (fine-tuning)',
          picture: `<p>After the library, an apprenticeship. A senior colleague shows thousands of examples: here is a request, here is a great reply. The apprentice already knows the facts; now they learn the manners and the format of the job.</p>`,
          see: { html: `<p class="nw-text"><b>Prompt:</b> What is the capital of France?</p><div class="two-col"><div class="think-col bad"><h4>Base model</h4><p>What is the capital of Germany? What is the capital of Italy? What is the capital of Spain?</p><p class="small">It continues the text the way a quiz web page would.</p></div><div class="think-col good"><h4>After fine-tuning</h4><p>The capital of France is Paris.</p><p class="small">Same knowledge, now used to answer.</p></div></div>` },
          name: `<p><dfn>Fine-tuning</dfn> continues training on a smaller, targeted data set. Training on instruction-and-answer pairs is called <dfn>supervised fine-tuning (SFT)</dfn> or instruction tuning. Companies also fine-tune models on their own examples to fix a style or a format; whether that beats RAG is a Level 2 question.</p>`
        },
        {
          title: 'Stage 3: learn what people prefer (RLHF)',
          picture: `<p>A chef cooks two versions of a dish, and tasters say which one they like better. The chef doesn\u2019t get a recipe, only \u201Cthis one, not that one\u201D, thousands of times. Slowly the cooking shifts toward what people enjoy.</p>`,
          guide: { see: 'A question and two possible answers, A and B, as a model might write them.', play: ['Read both answers.', 'Tap the button under the one you would rather receive.', 'Read the note: it explains why most human raters choose as they do.'], keep: 'This is the human part of training (RLHF). People don’t write the correct answer; they only say which of two is better. Thousands of such choices teach the model to be clearer, more helpful and safer.' },
          see: { widget: 'prefer', opts: {
            q: 'My code throws NullReferenceException. What should I do?',
            answers: ['Some object is null. Fix it.', 'It means you used a variable that holds null. Look at the line in the stack trace, check which variable on it can be null, and either set it or check it first (for example with ?. or an if).'],
            better: 1,
            why: 'B explains what the error means and gives steps. Thousands of choices like this teach the model to be specific and helpful, and also to refuse harmful requests politely.'
          } },
          name: `<p><dfn>Reinforcement learning from human feedback (RLHF)</dfn> trains a <dfn>reward model</dfn> on people\u2019s choices between answers, then tunes the LLM to produce answers the reward model scores highly. Related methods (such as DPO, or feedback from an AI guided by written principles) reach the same goal with less human effort. This stage shapes tone, helpfulness and safety, but adds little new knowledge.</p>`
        }
      ],
      hood: [
        {
          title: 'One step of gradient descent',
          html: `<p>For one knob <i>w</i>, one step is:</p>
<p class="formula">w\u2099\u2091\u2093\u209C = w \u2212 \u03B7 \u00D7 slope(w)</p>
<p><b>\u03B7</b> (eta) is the learning rate. If the slope is positive (uphill to the right), the knob moves left, and vice versa. Real training computes the slope for all parameters at once with an algorithm called <b>backpropagation</b>, and averages it over a batch of examples so each step is less noisy.</p>`
        },
        {
          title: 'What \u201Closs\u201D measures for an LLM',
          html: `<p>For each position, look at the probability the model gave to the token that actually came next, <i>p</i>. The loss is:</p>
<p class="formula">loss = \u2212log(p)</p>
<ul><li>The model gave the right token 90%: loss = \u2212log(0.9) \u2248 <b>0.11</b>. Small, good.</li><li>It gave it 1%: loss = \u2212log(0.01) \u2248 <b>4.6</b>. Large, bad.</li></ul>
<p>Averaged over trillions of positions, this one number is what pre-training pushes down. It is called <b>cross-entropy loss</b>. Notice it rewards giving likely text a high probability. Nothing in it rewards being true, which matters for the next lesson.</p>`
        }
      ],
      dev: [
        'You will almost never pre-train. You may fine-tune, usually through your provider\u2019s service, when prompting and RAG are not enough.',
        'Fine-tuning teaches format and style well, and facts poorly. To give a model your facts, use RAG (Level 2).',
        'Remember the knowledge cutoff: for anything recent, put the information in the prompt.',
        'Bigger is not always better for your app: a smaller model is cheaper and faster and is often enough. Level 4 covers choosing.'
      ],
      myths: [
        ['\u201CThe model keeps learning from my chats.\u201D', 'Calling a model does not change its weights. Providers may use data for future training only under their own policies, and business APIs typically do not.'],
        ['\u201CFine-tuning is how you teach a model your documents.\u201D', 'It can absorb some, but unreliably, and it can\u2019t cite them. Retrieval is the standard pattern for facts.']
      ],
      keep: [
        'A model is a neural network; its knowledge sits in billions of parameters (weights).',
        'Training is gradient descent: measure the loss, follow the slope downhill, repeat.',
        'Stage 1 pre-training (next-token prediction on huge text) gives knowledge and language; it sets a knowledge cutoff.',
        'Stage 2 fine-tuning teaches the assistant format; stage 3 RLHF teaches what people prefer, including safety.'
      ],
      next: 'ai-context'
    },
    quiz: [
      { q: 'What are a model\u2019s parameters?', options: ['The numbers (weights) adjusted in training', 'The options you pass when calling it', 'The words in its vocabulary', 'The documents it was trained on'], answer: 0, explain: 'Parameters are the weights and other learned numbers; \u201C70B\u201D means 70 billion of them.' },
      { q: 'During gradient descent, what does the learning rate control?', options: ['How big each step downhill is', 'How many layers the model has', 'How much text is used in total', 'Which tokens are in the vocabulary'], answer: 0, explain: 'The learning rate is the step size. Too big and training overshoots; too small and it crawls.' },
      { q: 'Why does pre-training need no human labels?', options: ['The next token in the text is the answer', 'People label each sentence in advance', 'The model invents its own training text', 'Labels are added by the tokenizer'], answer: 0, explain: 'Pre-training is self-supervised: the text itself supplies the right next token at every position.' },
      { q: 'You ask a base model (no fine-tuning) a question. What may happen?', options: ['It continues with more questions', 'It always gives a perfect answer', 'It refuses to answer anything', 'It replies only in token ids'], answer: 0, explain: 'A base model continues text the way it appears online; answering is learned in fine-tuning.' },
      { q: 'What does RLHF mainly change?', options: ['Tone, helpfulness and safety', 'The size of the vocabulary', 'The knowledge cutoff date', 'The number of layers'], answer: 0, explain: 'Learning from human preferences shapes how the model answers; it adds little new knowledge.' },
      { q: 'A model doesn\u2019t know about an event from last month. Why?', options: ['It happened after the knowledge cutoff', 'The temperature was set too low', 'The event was in a different language', 'The model forgot it after training'], answer: 0, explain: 'Training data stops at a date. For recent facts, put the information in the prompt (or use RAG).' }
    ]
  });
})();
