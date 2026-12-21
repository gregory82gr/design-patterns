(function () {
  DPS.registerPattern({
    id: 'q-l4-checkpoint', section: 'quantum', kind: 'lesson', category: 'Engineering pattern', level: 4, circle: 3, minutes: 15,
    name: 'Level 4 checkpoint',
    tagline: 'From a pattern to a running quantum service in six steps, five engineering decisions to make, and a test of all of Level 4.',
    lesson: {
      why: `<p>Level 4 turned algorithms into engineering. You estimated what a program costs, cleaned noisy statistics, chose a machine, cut a circuit that didn’t fit, ran a long loop without drowning in queues, and packaged it all behind an interface. This page puts the six steps in order, asks you to pick the right pattern for five situations from real projects, and ends with a quiz on all of Level 4. It also closes the quantum road map from Level 0.</p>`,
      before: ['q-resources', 'q-mitigation', 'q-circuit-cutting', 'q-module'],
      concepts: [
        {
          title: 'From a pattern to a running service',
          picture: `<p>Building a house: a cost estimate, the right plot, splitting work that doesn’t fit the crane, quality control, a site manager who coordinates the trades, and finally keys, a manual and a maintenance contract.</p>`,
          see: { html: DPS.q.pipelineFig + `<p class="small">Click a step to open its lesson. Not every project needs every step: a small circuit on a good device may skip cutting; a one-off experiment may skip orchestration.</p>` },
          name: `<p>These steps are where the engineering patterns sit in the life of a quantum application: <dfn>design</dfn> (estimate, module), <dfn>compile</dfn> (select, cut, translate), <dfn>run</dfn> (execute, orchestrate), <dfn>results</dfn> (mitigate, reconstruct) and <dfn>operate</dfn> (archive, test, observe).</p>`
        },
        {
          title: 'Choose the pattern',
          picture: `<p>Five messages from colleagues, each describing a problem. Which pattern from this level answers it?</p>`,
          guide: { title: 'How to use this checkpoint (start here)', see: 'Five short situations with three options each. Every answer comes with the reason.', play: ['Ask what is actually wrong: too big, too noisy, too slow, too uncertain, or too hard to use?', 'Pick an option, then read the explanation, even when you were right.'], keep: 'Too big → cut it. Too noisy → mitigate. Too slow → sessions or runtimes. Too uncertain → estimate. Too hard to use → modules and interfaces.' },
          see: { widget: 'qopspick' },
          name: `<p>Next comes <a href="#/labs/lab-qsim"><b>Lab 5</b></a>: you build your own small state-vector simulator in C# in sprints, and use it to test the patterns of all five levels, from a single qubit to a hybrid module.</p>`
        },
        {
          title: 'The whole journey',
          picture: `<p>Five levels, one direction: from what a qubit is to how a quantum service runs in production.</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Level</th><th>The question it answers</th><th>Key ideas</th></tr></thead><tbody>
<tr><td><a href="#/quantum/q-bits">0 \u00B7 How a qubit thinks</a></td><td>What is different about quantum?</td><td>Amplitudes, measurement, gates, entanglement, interference, noise</td></tr>
<tr><td><a href="#/quantum/q-initialization">1 \u00B7 Algorithm patterns</a></td><td>How are quantum algorithms built?</td><td>Superposition, oracles, uncompute, phase shift, amplification, QFT</td></tr>
<tr><td><a href="#/quantum/q-basis-encoding">2 \u00B7 Data encoding</a></td><td>How does data get in?</td><td>Basis, angle and amplitude encoding, the loading problem</td></tr>
<tr><td><a href="#/quantum/q-split">3 \u00B7 Hybrid patterns</a></td><td>How are today’s machines used?</td><td>Quantum-classic split, VQA, VQE, QAOA, warm start, kernels</td></tr>
<tr><td><a href="#/quantum/q-resources">4 \u00B7 Engineering and operations</a></td><td>How does it become software?</td><td>Estimation, mitigation, selection, cutting, execution, modules</td></tr>
</tbody></table></div>` },
          name: `<p>The patterns of all levels come from one research community and are younger than the classic design patterns; expect names and boundaries to keep moving. The habits behind them are stable: keep the quantum part small, measure the costs, and engineer everything around it as carefully as the circuit itself.</p>`
        }
      ],
      hood: [],
      dev: [
        'Start every quantum project with a resource estimate and a classical baseline; decide on hardware and execution only after that.',
        'Keep each Level 4 step a replaceable component: a selector, a cutter, a mitigator, an executor, a module.'
      ],
      codes: [],
      myths: [],
      keep: [
        'Estimate first: logical and physical qubits, runtime, for several hardware assumptions.',
        'Mitigate readout and gate errors in the statistics; correction is the long-term answer.',
        'Select hardware per circuit; cut circuits that don’t fit, as few times as possible.',
        'Run long loops in sessions or runtimes, processes as workflows, and package it all as modules.'
      ],
      next: null
    },
    quiz: [
      { q: 'What does resource estimation tell you before running?', options: ['Qubits and runtime needed', 'The exact result of the run', 'Which provider is cheapest', 'How many users will call it'], answer: 0, explain: 'For a chosen hardware model.' },
      { q: 'What does readout error mitigation correct?', options: ['Misread measurement results', 'Errors in CNOT gates', 'Long queue times', 'Wrong circuit wiring'], answer: 0, explain: 'With a calibrated confusion matrix.' },
      { q: 'What does zero-noise extrapolation need?', options: ['Runs at amplified noise levels', 'More physical qubits', 'A larger device', 'Error-free hardware'], answer: 0, explain: 'Then a fit back to zero.' },
      { q: 'Why can a SWAP make a device a poor choice?', options: ['Each one adds three CNOTs', 'It removes a qubit', 'It doubles the queue', 'It needs a T factory'], answer: 0, explain: 'More gates, more noise.' },
      { q: 'What is the price of circuit cutting?', options: ['Many more shots per cut', 'Results become biased', 'More qubits are needed', 'Q# can’t express it'], answer: 0, explain: 'Exponential in the number of cuts.' },
      { q: 'Which execution pattern runs the classical loop next to the QPU?', options: ['Pre-deployed execution', 'Standalone circuit execution', 'Ad-hoc hybrid code execution', 'Unified observability'], answer: 0, explain: 'A hybrid runtime or job.' },
      { q: 'What does orchestrated execution add to a hybrid program?', options: ['Retries, state and a record', 'Faster gates on every QPU', 'Built-in error correction', 'Fewer classical steps overall'], answer: 0, explain: 'Robust and resumable.' },
      { q: 'What should a classical-quantum interface expose?', options: ['Domain inputs and outputs', 'Qubit indices and gates', 'Raw gate angles per layer', 'Device names and queues'], answer: 0, explain: 'The qubits stay hidden.' }
    ]
  });
})();
