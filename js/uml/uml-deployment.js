(function () {
  const { S, G, node3d, artifact, line, note, T } = DPS.uk;
  const env = (k, x, y, w, hh, name) => `<g data-k="${k}"><rect class="fs c-green" x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>` +
    T(x + w / 2, y + 16, '\u00ABexecutionEnvironment\u00BB', { cls: 'fsm' }) + T(x + w / 2, y + 32, name, { cls: 'fbold fsm' }) + '</g>';

  const anatomy =
    node3d('device', 20, 40, 170, 110, ':Laptop', { stereo: 'device' }) +
    G('browser', `<rect class="fs c-green" x="38" y="100" width="130" height="38" rx="3"/>` + T(103, 124, 'Browser', { cls: 'fbold fsm' })) +
    node3d('node', 300, 30, 300, 200, 'web01 : LinuxServer', { stereo: 'server' }) +
    env('env', 318, 92, 262, 124, '.NET 8 runtime') +
    artifact('artifact', 340, 140, 218, 62, 'Shop.Web.dll') +
    node3d('db', 640, 50, 130, 100, 'SQL Server', { stereo: 'database' }) +
    G('path', line(190, 100, 300, 110, { end: 'none', label: '\u00ABHTTPS\u00BB', lx: 245, ly: 96 })) +
    G('path2', line(612, 120, 640, 110, { end: 'none' }) + T(626, 180, '\u00ABTCP 1433\u00BB', { cls: 'fsm flab' })) +
    G('manifest', artifact(null, 20, 220, 170, 56, 'Shop.Web.csproj') + line(190, 248, 338, 190, { dash: true, end: 'open', label: '\u00ABmanifest\u00BB', lx: 250, ly: 236 }));

  const cloud = [
    S(0, node3d('client', 20, 150, 140, 80, ':Browser', { stereo: 'device' })),
    S(1, node3d('webnode', 230, 40, 250, 150, 'App Service', { stereo: 'node' }) + artifact('web', 250, 100, 210, 62, 'shop-web (container)') + G('p1', line(160, 190, 230, 150, { end: 'none', label: 'HTTPS', lx: 186, ly: 158 }))),
    S(2, node3d('sql', 590, 40, 190, 90, 'Azure SQL', { stereo: 'database' }) + G('p2', line(492, 100, 590, 90, { end: 'none', label: 'TDS', lx: 540, ly: 88 }))),
    S(3, node3d('bus', 590, 200, 190, 90, 'Service Bus', { stereo: 'queue' }) + G('p3', line(492, 150, 590, 240, { end: 'none', label: 'AMQP', lx: 548, ly: 186 }))),
    S(4, node3d('worknode', 230, 250, 250, 140, 'Container Apps', { stereo: 'node' }) + artifact('worker', 250, 308, 210, 62, 'shop-worker (container)') + G('p4', line(492, 320, 590, 270, { end: 'none', label: 'AMQP', lx: 548, ly: 312 }))),
    S(5, note('rule', 20, 300, 190, 'One artifact per\ndeployable; one path\nper network protocol.'))
  ].join('');
  const code = `
// .NET Aspire AppHost: the deployment model, in C# // @rule
var builder = DistributedApplication.CreateBuilder(args);

var sql = builder.AddSqlServer("sql").AddDatabase("shopdb"); // @sql
var bus = builder.AddAzureServiceBus("bus"); // @bus

builder.AddProject<Projects.Shop_Web>("shop-web") // @web,webnode
       .WithReference(sql) // @p2
       .WithReference(bus) // @p3
       .WithExternalHttpEndpoints(); // @client,p1

builder.AddProject<Projects.Shop_Worker>("shop-worker") // @worker,worknode
       .WithReference(bus); // @p4

builder.Build().Run();`;

  DPS.figures['uml-deployment'] = [
    { title: 'Nodes, environments and artifacts', w: 790, h: 290, svg: anatomy,
      caption: 'A deployment diagram answers "where does it run?": the hardware and software environments, what is installed on them, and how they talk.',
      parts: {
        device: ['Device node', 'A node is a computational resource, drawn as a 3D box. \u00ABdevice\u00BB means physical hardware.'],
        browser: ['Nested environment', 'Nodes nest: the browser runs on the laptop.'],
        node: ['Node instance', 'An underlined-style name <code>web01 : LinuxServer</code> is a specific machine; <code>LinuxServer</code> alone would be a kind of machine.'],
        env: ['Execution environment', 'Software that hosts other software: a runtime, an application server, a container engine.'],
        artifact: ['Artifact', 'A physical file produced by the build (DLL, container image, script) deployed on a node. Drawn as a box with a page icon.'],
        db: ['Database node', 'A node with a custom stereotype. Teams often use icons for \u00ABdatabase\u00BB, \u00ABqueue\u00BB, \u00ABcloud\u00BB.'],
        path: ['Communication path', 'A line between nodes means they can exchange signals; the stereotype names the protocol.'],
        path2: ['Communication path', 'The web server talks to SQL Server over TCP port 1433.'],
        manifest: ['\u00ABmanifest\u00BB', 'An artifact <em>manifests</em> the model elements it is built from: the DLL is the compiled project.']
      } }
  ];
  DPS.figures['uml-deployment:example'] = [
    { title: 'An online shop on Azure', w: 790, h: 400, svg: cloud.replace(/data-s="\d+"/g, ''),
      caption: 'Two containers, a database and a message broker. The same model can be described in C# with a .NET Aspire AppHost.',
      parts: {
        client: 'The customer\u2019s browser.', webnode: 'Azure App Service hosts the web container.', web: 'The web application\u2019s container image.',
        p1: ['HTTPS', 'Public traffic.'], sql: 'Managed SQL database.', p2: ['TDS', 'The SQL Server protocol.'],
        bus: 'Azure Service Bus: queues and topics.', p3: ['AMQP', 'The web app publishes events.'],
        worknode: 'Azure Container Apps hosts the background worker.', worker: 'The worker\u2019s container image.', p4: ['AMQP', 'The worker consumes events.'],
        rule: ['Note', 'A deployment diagram is the map you need when something is slow or down.']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-deployment', kind: 'diagram', name: 'Deployment Diagram', section: 'uml', category: 'Structural',
    tagline: 'Where the software runs and how the machines are connected.',
    learn: {
      intro: {
        text: `<p>A <strong>deployment diagram</strong> maps software onto infrastructure. Its boxes are <strong>nodes</strong> (machines, devices, containers, cloud services), the files placed on them are <strong>artifacts</strong>, and the lines are <strong>communication paths</strong> with their protocols.</p>
<p>It is the diagram operations people read first: which components share a machine, what crosses the network, which protocol and port need to be open, what fails if one node goes down. In cloud systems it doubles as a picture of the infrastructure code (Bicep, Terraform, .NET Aspire).</p>`,
        idea: '3D boxes are places where code runs; page-shaped boxes are the files deployed there; lines are network connections.',
        how: ['Find the <b>nodes</b> (3D boxes) and their stereotypes: \u00ABdevice\u00BB, \u00ABexecutionEnvironment\u00BB, \u00ABdatabase\u00BB\u2026', 'Look inside for <b>nested nodes</b> and <b>artifacts</b>: what is installed where.', 'Read the <b>communication paths</b> and their protocols.', 'Ask the operational questions: single points of failure, network boundaries, what scales.'],
        principles: ['Infrastructure', 'Operations', 'Security reviews', 'Scaling and failure analysis']
      },
      notation: [
        ['Node', '3D box', 'a computational resource'],
        ['Device', '3D box with \u00ABdevice\u00BB', 'physical hardware'],
        ['Execution environment', 'node with \u00ABexecutionEnvironment\u00BB', 'runtime, container engine, application server'],
        ['Artifact', 'box with \u00ABartifact\u00BB and a page icon', 'deployable file (DLL, image, script)'],
        ['Deployment', 'artifact drawn inside a node', 'the artifact is installed there'],
        ['Communication path', 'solid line between nodes', 'network link, often with a protocol'],
        ['\u00ABmanifest\u00BB', 'dashed arrow artifact \u2192 element', 'the artifact is built from that element']
      ],
      exampleTitle: 'An online shop on Azure',
      mappingTitle: 'From infrastructure code to the diagram',
      mapping: [
        ['Node + artifact <code>shop-web</code>', 'builder.AddProject<Projects.Shop_Web>("shop-web");'],
        ['Database node', 'builder.AddSqlServer("sql").AddDatabase("shopdb");'],
        ['Communication path web \u2014 sql', '.WithReference(sql)'],
        ['Public HTTPS path', '.WithExternalHttpEndpoints()']
      ],
      mistakes: ['<b>Mixing it with a component diagram.</b> Components are logical; nodes and artifacts are physical.', '<b>Unlabeled paths.</b> The protocol and port are often the most useful facts.', '<b>Drawing one huge diagram for all environments.</b> Draw one per environment if they really differ (development, production).'],
      whenUse: ['You plan or document how a system is hosted.', 'You review security (what is exposed, what crosses the network).', 'You analyze availability and scaling.'],
      whenNot: ['Everything runs in one process on one machine.', 'The infrastructure code is the single source of truth and a generated view already exists.'],
      dotnet: ['<b>.NET Aspire</b> describes the deployment model in C# (AppHost) and shows it live in its dashboard.', 'Azure\u2019s <b>Bicep visualizer</b> and Terraform graph render infrastructure-as-code as deployment-style diagrams.', 'The C4 model\u2019s deployment diagram is a lighter variant often used in architecture docs.'],
      seenIn: [['api-gateway', 'The gateway is a separate node in front of the services.'], ['bulkhead', 'Bulkheads can be separate nodes or pools.'], ['outbox', 'The relay process can run on its own node.']],
      related: ['uml-component', 'uml-package', 'uml-communication']
    },
    build: {
      intro: '<p>Draw the production setup of an online shop and see the .NET Aspire AppHost lines that describe the same thing.</p>',
      w: 790, h: 400, svg: cloud, code,
      steps: [
        { t: '<p><b>Start with the user\u2019s device.</b> A node with the \u00ABdevice\u00BB stereotype.</p>', tags: [] },
        { t: '<p><b>A node and an artifact.</b> App Service is a node; the web container image is an artifact deployed on it. The HTTPS path connects it to the browser.</p>', tags: ['web', 'client'] },
        { t: '<p><b>The database.</b> A node with a \u00ABdatabase\u00BB stereotype and a path labeled with its protocol.</p>', tags: ['sql', 'p2'] },
        { t: '<p><b>A message broker.</b> The web app publishes events to Service Bus.</p>', tags: ['bus', 'p3'] },
        { t: '<p><b>A second deployable.</b> The worker runs in its own container on another node and consumes the events.</p>', tags: ['worker', 'p4'] },
        { t: '<p><b>Read the map.</b> Now you can answer: what is public, what talks to what, and what stops if Service Bus is down.</p>', tags: ['rule'] }
      ]
    },
    quiz: [
      { q: 'How is a node drawn in a deployment diagram?', options: ['As an ellipse', 'As a 3D box', 'As a stick figure', 'As a folder'], answer: 1, explain: 'Nodes are 3D boxes.' },
      { q: 'What is an artifact?', options: ['A node that hosts running software', 'A physical file such as a DLL or container image', 'An interface that a component exposes to others', 'A class marked with «file»'], answer: 1, explain: 'Artifacts are deployable files.' },
      { q: 'What does a line between two nodes mean?', options: ['A dependency between two artifacts', 'A communication path, usually labeled with a protocol', 'The node on the left hosts the node on the right', 'Both nodes run the same artifact'], answer: 1, explain: 'Communication paths show network links.' },
      { q: 'Which .NET tool describes a deployment model in C#?', options: ['.NET Aspire AppHost', 'A Dockerfile', 'appsettings.json', 'MSBuild .targets files'], answer: 0, explain: 'The Aspire AppHost declares projects, containers and their connections.' }
    ]
  });
})();
