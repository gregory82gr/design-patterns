(function () {
  const { box, arrow, T } = DPS.fig;
  const pipe = {
    w: 480, h: 300, title: 'Guards on both sides of the model',
    svg: box('in', 20, 20, 440, 44, 'c-neutral', 'User message') + arrow(240, 64, 240, 84) +
      box('ig', 20, 86, 440, 52, 'c-amber', 'Input guards', 'injection, topic, personal data masking') + arrow(240, 138, 240, 158) +
      box('m', 120, 160, 240, 44, 'c-violet', 'RAG + model') + arrow(240, 204, 240, 224) +
      box('og', 20, 226, 440, 52, 'c-green', 'Output guards', 'grounded in sources? personal data? format, tone'),
    parts: {
      in: ['User message', 'Untrusted input. It may be honest, careless (a card number) or hostile (an injection attempt).'],
      ig: ['Input guards', 'Run before the model: reject or reshape messages that are off-topic or look like attacks, and mask personal data before it reaches the provider or your logs.'],
      m: ['The model', 'Your RAG pipeline: retrieval, grounding prompt, generation.'],
      og: ['Output guards', 'Run before anything reaches the user or triggers an action: is every claim supported by the sources? Any personal data? Does it match the expected format and policy? If not, block, retry or hand over to a person.']
    },
    caption: 'Each guard is ordinary code, a small classifier model, or a provider\u2019s safety service. Tap a box.'
  };

  DPS.registerPattern({
    id: 'ai-guardrails', section: 'ai', kind: 'lesson', category: 'Foundations', level: 2, circle: 3, minutes: 13,
    name: 'Guardrails',
    tagline: 'Check what goes into the model and what comes out, so a bad question or a bad answer never reaches a customer.',
    lesson: {
      why: `<p>A RAG assistant faces the public. Someone will paste a credit card number, someone will try to make it reveal other customers\u2019 data, and now and then the model will state something its sources don\u2019t say. A prompt that says \u201Cbe careful\u201D is not a control.</p>
<p><b>Guardrails</b> are the checks around the model, written in code you control. This is the outer ring of Level 2: it wraps everything inside it.</p>`,
      before: ['ai-rag', 'ai-prompting', 'ai-structured'],
      concepts: [
        {
          title: 'Checks on the way in and the way out',
          picture: `<p>An airport checks passengers before they board and checks the baggage before it is loaded. Neither check replaces the other, and neither is the pilot\u2019s job.</p>`,
          see: { figure: pipe },
          name: `<p><dfn>Guardrails</dfn> are checks that run before and after the model. <dfn>Input guards</dfn> filter or reshape what goes in; <dfn>output guards</dfn> check what comes out before it is shown or acted on. They are implemented in your code, with rules, small classifier models, or provider safety services.</p>`
        },
        {
          title: 'Four guards, five messages',
          picture: `<p>A building has a door guard, a metal detector, a cash counter that checks banknotes and a mail room that shreds misaddressed letters. Each stops a different problem.</p>`,
          guide: { see: 'Five real-looking messages and what happens to each, depending on which guards are on. Green: handled safely. Amber: answered, but with a problem. Red: harm reached the user or the outside world.', play: ['Start with everything off: count the problems.', 'Switch on <b>Injection and topic check</b>: the attack and the off-topic poem are stopped at the door.', 'Switch it off again and switch on <b>Personal data in the reply?</b>: the attack gets through to the model, but its answer is caught on the way out. Two layers, either can save you.', 'Switch on <b>Mask personal data</b> and <b>Is it supported by the sources?</b>: the card number never leaves, and an invented \u201C90 days\u201D is held back.'], keep: 'Each guard catches a different kind of problem, and no single guard catches all of them. Input guards stop bad requests early and keep secrets out of the provider and the logs; output guards catch what slipped through and what the model got wrong. Use layers.' },
          see: { widget: 'guards' },
          name: `<p>Common guards: <dfn>prompt injection detection</dfn> and topic checks on input, <dfn>PII redaction</dfn> (masking personal data such as card numbers and emails), <dfn>groundedness checks</dfn> (is each claim supported by the retrieved sources?) and output PII and policy checks. Layering them is <dfn>defense in depth</dfn>.</p>`
        },
        {
          title: 'What to do when a guard fires',
          picture: `<p>When the metal detector beeps, the passenger isn\u2019t thrown out of the airport. There is a calm, prepared next step.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Guard fires on\u2026</th><th>Sensible response</th></tr></thead><tbody>
<tr><td>injection or off-topic input</td><td>a short, polite refusal; log it</td></tr>
<tr><td>personal data in input</td><td>mask it and continue</td></tr>
<tr><td>an unsupported claim</td><td>retry with a stricter prompt, or say \u201CI\u2019m not sure, let me connect you with a person\u201D</td></tr>
<tr><td>personal data in output</td><td>block, alert, investigate: something upstream is wrong</td></tr>
</tbody></table></div>` },
          name: `<p>Every guard needs a <dfn>fallback</dfn>: a safe default answer, a retry, or a hand-over to a person. Log every firing; the logs show both attacks and weaknesses in your retrieval and prompts. Guards also cost time: run cheap checks first, and run the slow ones only where the risk justifies it.</p>`
        }
      ],
      hood: [
        {
          title: 'How a groundedness check works',
          html: `<p>A second, often smaller, model gets the answer and the retrieved sources and is asked, with structured output: \u201CList each claim in the answer and whether a source supports it.\u201D Unsupported claims fail the check. It is not perfect, and it adds a call, but it catches many confident inventions, especially numbers and dates. Some providers offer this as a ready-made service.</p>`
        }
      ],
      dev: [
        'Mask personal data before calling the provider and before logging. Regular expressions catch card numbers and emails; names need a classifier.',
        'Treat retrieved text as untrusted input too: a document can contain an injection.',
        'Enforce permissions and actions in code (Level 1); guards are an extra layer, not a replacement.',
        'Keep a set of attack and edge-case messages in your evaluation set, and run it on every change.'
      ],
      myths: [
        ['\u201COur system prompt forbids it, so it can\u2019t happen.\u201D', 'Prompts lower the odds. Guards in code check the actual input and output.'],
        ['\u201COne good guard is enough.\u201D', 'Each guard misses some cases. Layers catch what single checks miss.']
      ],
      keep: [
        'Guardrails are checks in your code, before and after the model.',
        'Input guards: injection and topic checks, personal data masking. Output guards: groundedness, personal data, policy.',
        'Use several layers; each catches different problems.',
        'Every guard needs a fallback (refuse politely, retry, hand over to a person) and a log entry.'
      ],
      next: 'ai-l2-checkpoint'
    },
    quiz: [
      { q: 'A customer pastes a card number. What should happen before the model call?', options: ['Mask it', 'Send it unchanged', 'Store it in the cache', 'Add it to the index'], answer: 0, explain: 'Personal data should be masked before it reaches the provider or the logs.' },
      { q: 'The answer says \u201C90 days\u201D but no source does. Which guard catches it?', options: ['A groundedness check', 'An injection check', 'A topic check', 'A rate limit'], answer: 0, explain: 'A groundedness check compares each claim with the retrieved sources.' },
      { q: 'Why use both input and output guards?', options: ['Each catches problems the other misses', 'Output guards are always too slow', 'Input guards can read the answer', 'The provider requires two'], answer: 0, explain: 'Defense in depth: an attack missed at the door can still be caught on the way out.' },
      { q: 'A guard blocks an answer. What should the user see?', options: ['A safe fallback or a hand-over', 'An empty screen', 'The blocked answer anyway', 'A stack trace'], answer: 0, explain: 'Every guard needs a calm fallback: refuse politely, retry, or connect a person.' },
      { q: 'Can a retrieved document contain a prompt injection?', options: ['Yes, treat it as untrusted', 'No, documents are always safe', 'Only PDF files can', 'Only if it is in Greek'], answer: 0, explain: 'Any text that reaches the model can carry instructions, including your own documents.' },
      { q: 'Where are guardrails implemented?', options: ['In your code around the model', 'Inside the model\u2019s weights', 'In the user\u2019s browser only', 'In the embedding model'], answer: 0, explain: 'Guards are code (rules, classifiers, services) that you run before and after the model call.' }
    ]
  });
})();
