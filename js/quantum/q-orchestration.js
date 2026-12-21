(function () {
  DPS.registerPattern({
    id: 'q-orchestration', section: 'quantum', kind: 'lesson', category: 'Execution pattern', level: 4, circle: 3, minutes: 16,
    name: 'Orchestrated execution',
    tagline: 'How a hybrid program actually runs: from a single circuit, through sessions and runtimes next to the QPU, to whole workflows with retries, data and people in the loop.',
    lesson: {
      why: `<p>Level 3 drew the hybrid loop as two boxes and two arrows. In production, those arrows are network calls to a shared machine with a queue, the classical side has its own steps (load data, select hardware, mitigate, store, notify), and things fail. The execution patterns of Georg et al. (2023) name five ways to run quantum applications, from the simplest to the most complete: <b>Standalone circuit execution</b>, <b>Ad-hoc hybrid code execution</b>, <b>Pre-deployed execution</b>, <b>Prioritized execution</b> and <b>Orchestrated execution</b>. This lesson shows what each buys you, mostly in time.</p>`,
      before: ['q-split', 'q-vqe', 'q-hardware-selection'],
      pattern: {
        name: 'Orchestrated Execution', aka: 'Quantum workflow',
        intent: 'Control the data and control flow of a hybrid quantum application by modeling its classical and quantum parts as tasks of a workflow, executed by a workflow engine.',
        figure: DPS.q.workflowFig,
        figureCaption: 'A VQE study as a workflow: classical tasks (white) and the quantum task (cyan) with a loop, a decision and the steps after it. The engine runs it, retries failed tasks, and records every step.',
        layer: ['run', 'operate'],
        problem: 'A real quantum application is a long, multi-step process: data preparation, hardware selection, many quantum jobs, mitigation, post-processing, storage, sometimes a human decision. Gluing these together in one script makes it fragile, hard to observe and impossible to resume after a failure.',
        solution: 'Model each step as a task of a workflow (for example in BPMN or a workflow-as-code engine). Quantum tasks call a QPU, a hybrid runtime or a selector; classical tasks run as services or functions. The engine passes data between tasks, handles retries and timeouts, keeps the state durable and records an audit trail. Inner loops that need low latency stay inside a single quantum task (pre-deployed or prioritized execution).',
        when: 'When an application has several steps, long-running jobs, external systems or people involved, or must be rerun and audited.',
        consequences: 'Robust, observable, resumable and reusable runs. But a workflow engine is another system to operate, and every task boundary adds latency, so tight optimizer loops must not be split across tasks.',
        known: 'Quantum workflows in BPMN (QuantME, Camunda) at the University of Stuttgart, Orquestra, Covalent, cloud workflow services calling Azure Quantum or Amazon Braket hybrid jobs.',
        related: ['q-split', 'q-module', 'q-mitigation'],
        source: DPS.q.engSource.execution
      },
      concepts: [
        {
          title: 'Five ways to run a quantum application',
          picture: `<p>Sending parcels: post one letter (a single circuit), drive to the post office each time you have something (ad-hoc), rent a mailroom inside the post office (pre-deployed), get a priority slot at the counter (prioritized), or hire a logistics company that plans the whole chain (orchestrated).</p>`,
          see: { html: `<div class="table-scroll"><table class="notation"><thead><tr><th>Execution pattern</th><th>What runs where</th><th>Good for</th></tr></thead><tbody>
<tr><td><b>Standalone circuit execution</b></td><td>One circuit, submitted as a job; counts come back</td><td>Experiments, demos, tests</td></tr>
<tr><td><b>Ad-hoc hybrid code execution</b></td><td>A script on your machine submits jobs in a loop</td><td>Prototypes, small loops</td></tr>
<tr><td><b>Pre-deployed execution</b></td><td>The classical code is deployed next to the QPU (a hybrid runtime or cloud services)</td><td>Long variational loops</td></tr>
<tr><td><b>Prioritized execution</b></td><td>A session or reservation keeps the device for a series of jobs</td><td>Many short jobs in a row</td></tr>
<tr><td><b>Orchestrated execution</b></td><td>A workflow engine runs all classical and quantum tasks</td><td>Production, multi-step processes</td></tr>
</tbody></table></div>` },
          name: `<p>In provider terms: a <dfn>session</dfn> (IBM, Azure) gives a series of jobs priority on one device; a <dfn>hybrid job</dfn> or <dfn>runtime</dfn> (Amazon Braket, IBM) runs your classical code in a container next to the QPU. Both shorten the round trip that Level 3 warned about.</p>`
        },
        {
          title: 'Where the time goes',
          picture: `<p>A doctor’s appointment of ten minutes can cost a whole morning: the drive, the waiting room, the paperwork. The ten minutes are the QPU; the rest is everything around it.</p>`,
          guide: { see: 'The same VQE, with a chosen number of optimizer steps, run in three ways. Each bar shows waiting in the queue, network and setup, and the time the QPU is actually busy.', play: ['Start at 200 steps with a normal queue: one job per step waits more than a day; the other two finish in minutes.', 'Set the queue to <b>busy</b>: only the first bar explodes.', 'Drag the steps down to 10: for short loops, ad-hoc execution is fine.'], keep: 'The QPU’s own time is tiny. Patterns that wait in the queue once (sessions) or bring the loop to the device (runtimes) save almost all of the rest.' },
          see: { widget: 'qexec' },
          name: `<p>Two numbers decide the pattern: the <dfn>queue time</dfn> per job and the number of <dfn>round trips</dfn>. A long loop of short jobs needs prioritized or pre-deployed execution; a long process of different steps needs orchestration; often both: a workflow whose quantum task is a runtime job.</p>`
        }
      ],
      hood: [{ title: 'Workflow engines and quantum tasks', html: `<p>Workflow engines keep the state of every running instance in a database, so a run that fails at step 9 resumes at step 9. Research at the University of Stuttgart extends BPMN with quantum-specific tasks (QuantME: quantum circuit execution, readout error mitigation, hardware selection) and transforms them into ordinary BPMN plus deployable services. General engines (workflow-as-code tools, cloud step functions) do the same with ordinary tasks that call a provider SDK.</p>` }],
      dev: [
        'Keep the tight optimizer loop inside one quantum task; orchestrate the steps around it.',
        'Make every task idempotent and its inputs and outputs explicit, so retries are safe.',
        'Record job ids, device, calibration time and parameters for every quantum task; results without them can’t be reproduced.'
      ],
      codes: [
        { title: 'C#: a tiny orchestrator with retries and a durable log', note: 'Each step is a named task with explicit input and output. A real engine adds persistence, timeouts, parallel branches and a UI; the shape is the same.', code: `var log = new List<string>();
var flow = new Workflow(log)
    .Step("load molecule",   _ => "H2, 0.735 Å")
    .Step("select hardware", m => "Ion-36")
    .Step("run VQE",         d => FlakyQpu.RunVqe(d), retries: 3)  // the quantum task
    .Step("mitigate",        e => e)                              // calibrated in the real thing
    .Step("store",           e => $"saved {e}");

Console.WriteLine(flow.Run());
log.ForEach(Console.WriteLine);

sealed class Workflow(List<string> log)
{
    private readonly List<(string Name, Func<object, object> Run, int Retries)> _steps = [];

    public Workflow Step(string name, Func<object, object> run, int retries = 0)
    {
        _steps.Add((name, run, retries));
        return this;
    }

    public object Run()
    {
        object data = "";
        foreach (var (name, run, retries) in _steps)
            for (int attempt = 1; ; attempt++)
                try { data = run(data); log.Add($"{name}: ok (attempt {attempt})"); break; }
                catch (TimeoutException) when (attempt <= retries) { log.Add($"{name}: timeout, retrying"); }
        return data;
    }
}

static class FlakyQpu
{
    private static int _calls;
    public static object RunVqe(object device) =>
        ++_calls == 1 ? throw new TimeoutException() : $"E = -1.137 Ha on {device}";
}` }
      ],
      myths: [
        ['“The QPU is the slow part.”', 'Usually queues, networks and setup dominate. The QPU may be busy for seconds of a run that takes days.'],
        ['“A workflow engine is overkill for quantum.”', 'For a demo, yes. For anything that runs repeatedly, takes hours, or must be audited, it is the difference between a script and a service.']
      ],
      keep: [
        'Five execution patterns: standalone, ad-hoc hybrid, pre-deployed, prioritized, orchestrated.',
        'Sessions and runtimes cut the waiting time of long loops.',
        'Orchestrated execution runs the whole process as a workflow, with retries and a record.',
        'Keep tight loops inside one task; orchestrate the steps around them.'
      ],
      next: 'q-module'
    },
    quiz: [
      { q: 'Which pattern keeps a device for a series of jobs?', options: ['Prioritized execution', 'Standalone circuit execution', 'Readout error mitigation', 'Circuit cutting'], answer: 0, explain: 'A session or reservation.' },
      { q: 'What does pre-deployed execution move next to the QPU?', options: ['The classical code of the loop', 'The user interface', 'The workflow database', 'The error-correction code'], answer: 0, explain: 'A hybrid runtime or job.' },
      { q: 'In a long VQE with one job per step, what dominates the time?', options: ['Waiting in the queue', 'The QPU running circuits', 'Compiling Q#', 'Drawing the results'], answer: 0, explain: 'Once per step.' },
      { q: 'What does a workflow engine add?', options: ['Retries, state and an audit trail', 'More qubits per device', 'Lower gate error rates', 'Faster single gates'], answer: 0, explain: 'Robust, resumable runs.' },
      { q: 'Where should a tight optimizer loop live?', options: ['Inside one quantum task', 'Split across many tasks', 'In the user interface', 'In a nightly batch'], answer: 0, explain: 'Task boundaries add latency.' }
    ]
  });
})();
