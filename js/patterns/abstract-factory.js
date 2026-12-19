(function () {
  const h = DPS.h;
  const F = {
    azure: { label: 'Azure', factory: 'AzureFactory', storage: 'AzureBlobStorage', queue: 'ServiceBusQueue', s: 'blob', q: 'sb', url: 'https://shop.blob.core.windows.net/invoices/', qn: 'Service Bus' },
    aws: { label: 'AWS', factory: 'AwsFactory', storage: 'S3Storage', queue: 'SqsQueue', s: 's3', q: 'sqs', url: 's3://shop-invoices/', qn: 'SQS' },
    local: { label: 'Local (dev)', factory: 'LocalFactory', storage: 'DiskStorage', queue: 'InMemoryQueue', s: 'disk', q: 'mem', url: 'file:///tmp/invoices/', qn: 'in-memory channel' }
  };
  const KEYS = Object.keys(F);

  DPS.registerPattern({
    id: 'abstract-factory',
    name: 'Abstract Factory',
    section: 'gof',
    category: 'Creational',
    tagline: 'Create whole families of related objects that are guaranteed to fit together.',
    learn: {
      intro: {
        text: `<p>Abstract Factory is a creational pattern about <em>families</em> of objects. Sometimes objects are not independent choices: they come in matching sets. A dark theme has dark buttons <em>and</em> dark scrollbars. A cloud provider offers storage <em>and</em> messaging that share credentials and regions. Mixing members of different families compiles, but fails at runtime or looks wrong.</p><p>The pattern introduces one interface, the <strong>abstract factory</strong>, with one creation method per kind of product (<code>CreateStorage()</code>, <code>CreateQueue()</code>). Each <strong>concrete factory</strong> implements all of them for one family. Client code receives a factory and only ever sees product <em>interfaces</em>, so it cannot name, and therefore cannot mix, concrete classes.</p><p>Where Factory Method creates <em>one</em> product through inheritance, Abstract Factory is an <em>object</em> passed to the client (composition) that creates a <em>consistent set</em> of products. In fact, each of its methods is often a factory method.</p>`,
        idea: 'Choose the family once, at the edge of the application, and let everything inside create products only through that family\u2019s factory.',
        how: ['List the kinds of product (storage, queue) and give each an interface.', 'Declare an abstract factory with one Create method per product kind.', 'Write one concrete factory per family; each returns its own matching products.', 'Inject the factory into the client; pick the concrete factory in the composition root.'],
        principles: ['Dependency Inversion', 'Consistency of families', 'Program to an interface']
      },
      exampleTitle: 'Cloud infrastructure for invoices',
      problem: `<p>An order service stores each PDF invoice and then publishes an <code>InvoiceCreated</code> message. Production runs on Azure (Blob Storage + Service Bus), a big customer insists on AWS (S3 + SQS), and developers want everything local (disk + in-memory queue). If <code>OrderProcessor</code> chooses concrete classes itself, it fills up with <code>if (cloud == ...)</code> blocks, and nothing stops someone from accidentally pairing S3 with Service Bus.</p>`,
      solution: `<p>Define <code>IBlobStorage</code> and <code>IMessageQueue</code>, plus <code>IInfrastructureFactory</code> with <code>CreateStorage()</code> and <code>CreateQueue()</code>. <code>AzureFactory</code>, <code>AwsFactory</code> and <code>LocalFactory</code> each create a matching pair. <code>OrderProcessor</code> receives one factory and never names a provider. Switching cloud is a single line in <code>Program.cs</code>, and a mismatched pair is impossible by construction.</p>`,
      analogy: 'An IKEA room collection: if you pick the "Hemnes" line, the bed, wardrobe and bedside table all match. You choose the collection once, and every piece you get from it fits with the others.',
      participants: [
        ['AbstractFactory (IInfrastructureFactory)', 'Declares one creation method per product kind.'],
        ['ConcreteFactory (AzureFactory, AwsFactory, LocalFactory)', 'Creates the products of one family.'],
        ['AbstractProduct (IBlobStorage, IMessageQueue)', 'The interface of each kind of product.'],
        ['ConcreteProduct (AzureBlobStorage, S3Storage, SqsQueue, ...)', 'A family-specific implementation.'],
        ['Client (OrderProcessor)', 'Uses only the abstract factory and the product interfaces.']
      ],
      whenUse: [
        'Your code must work with several families of related products and must never mix them.',
        'You want to switch an entire family (provider, theme, platform) in one place.',
        'You want to hide concrete product classes from the client completely.'
      ],
      whenNot: [
        'There is only one kind of product: Factory Method or plain DI is enough.',
        'New product <em>kinds</em> are added often. Each one changes the factory interface and every concrete factory.',
        'Only one family will ever exist. The extra interfaces are pure overhead.'
      ],
      dotnet: [
        '<code>System.Data.Common.DbProviderFactory</code> is the textbook example: <code>CreateConnection()</code>, <code>CreateCommand()</code>, <code>CreateParameter()</code> for SQL Server, PostgreSQL, SQLite...',
        'In ASP.NET Core you usually register the whole family conditionally: <code>if (useAws) services.AddSingleton&lt;IInfrastructureFactory, AwsFactory&gt;();</code>',
        '.NET 8 keyed services can hold several factories side by side: <code>AddKeyedSingleton&lt;IInfrastructureFactory, AwsFactory&gt;("aws")</code>.',
        'Test doubles: a single <code>FakeInfrastructureFactory</code> gives the system under test a coherent fake world.'
      ],
      pros: ['Products of one family are guaranteed to be compatible.', 'Clients are decoupled from concrete classes.', 'Swapping a whole family is a one-line change.', 'New families are added without touching clients (OCP).'],
      cons: ['Adding a new product kind touches the interface and every factory.', 'Many interfaces and classes for small problems.'],
      related: ['factory-method', 'builder', 'prototype', 'singleton', 'bridge']
    },
    principle: {
      uml: {
        width: 780, height: 400,
        nodes: [
          { id: 'af', x: 20, y: 20, w: 285, kind: 'interface', stereo: 'interface', title: 'AbstractFactory', methods: ['+ CreateProductA(): AbstractProductA', '+ CreateProductB(): AbstractProductB'] },
          { id: 'client', x: 350, y: 30, w: 120, title: 'Client' },
          { id: 'f1', x: 20, y: 200, w: 170, title: 'ConcreteFactory1', methods: ['+ CreateProductA()', '+ CreateProductB()'] },
          { id: 'f2', x: 210, y: 200, w: 170, title: 'ConcreteFactory2', methods: ['+ CreateProductA()', '+ CreateProductB()'] },
          { id: 'pa', x: 560, y: 20, w: 170, kind: 'interface', stereo: 'interface', title: 'AbstractProductA' },
          { id: 'a1', x: 480, y: 110, w: 120, title: 'ProductA1' },
          { id: 'a2', x: 640, y: 110, w: 120, title: 'ProductA2' },
          { id: 'pb', x: 560, y: 230, w: 170, kind: 'interface', stereo: 'interface', title: 'AbstractProductB' },
          { id: 'b1', x: 480, y: 330, w: 120, title: 'ProductB1' },
          { id: 'b2', x: 640, y: 330, w: 120, title: 'ProductB2' }
        ],
        edges: [
          { id: 'c-af', from: 'client', to: 'af', type: 'assoc' },
          { id: 'c-pa', from: 'client', to: 'pa', type: 'assoc' },
          { id: 'c-pb', from: 'client', to: 'pb', type: 'assoc', via: [[400, 250]] },
          { id: 'r1', from: 'f1', to: 'af', type: 'realize', via: [[105, 160], [150, 160]] },
          { id: 'r2', from: 'f2', to: 'af', type: 'realize', via: [[295, 160], [150, 160]] },
          { id: 'ra1', from: 'a1', to: 'pa', type: 'realize', via: [[540, 92], [645, 92]] },
          { id: 'ra2', from: 'a2', to: 'pa', type: 'realize', via: [[700, 92], [645, 92]] },
          { id: 'rb1', from: 'b1', to: 'pb', type: 'realize', via: [[540, 300], [645, 300]] },
          { id: 'rb2', from: 'b2', to: 'pb', type: 'realize', via: [[700, 300], [645, 300]] },
          { id: 'n1', from: 'f1', to: 'a1', type: 'dep' },
          { id: 'n2', from: 'f1', to: 'b1', type: 'dep' },
          { id: 'n3', from: 'f2', to: 'a2', type: 'dep', cls: 'alt' },
          { id: 'n4', from: 'f2', to: 'b2', type: 'dep', cls: 'alt' }
        ],
        notes: [{ x: 20, y: 300, w: 330, text: 'ConcreteFactory1 creates A1 + B1 (family 1).\nConcreteFactory2 creates A2 + B2 (family 2).\nThe client sees only the interfaces.' }]
      },
      map: [['af', 'AbstractFactory', 'IInfrastructureFactory'], ['f1', 'ConcreteFactory', 'AzureFactory, AwsFactory, LocalFactory'], ['pa', 'AbstractProduct', 'IBlobStorage, IMessageQueue'], ['a1', 'ConcreteProduct', 'AzureBlobStorage, ServiceBusQueue, S3Storage, SqsQueue, ...'], ['client', 'Client', 'OrderProcessor']]
    },
    labIntro: 'Pick a cloud family and press <b>Process order</b>. <code>OrderProcessor</code> asks the factory for a storage and a queue, then uses them through interfaces. Switch family and run again: the processor code never changes, and the two products always match.',
    uml: {
      width: 960, height: 470,
      nodes: [
        { id: 'client', x: 20, y: 30, w: 265, title: 'OrderProcessor', fields: ['- _factory: IInfrastructureFactory'], methods: ['+ ProcessAsync(order)'] },
        { id: 'af', x: 330, y: 30, w: 290, kind: 'interface', stereo: 'interface', title: 'IInfrastructureFactory', methods: ['+ CreateStorage(): IBlobStorage', '+ CreateQueue(): IMessageQueue'] },
        { id: 'is', x: 700, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'IBlobStorage', methods: ['+ UploadAsync(name, bytes): Uri'] },
        { id: 'iq', x: 700, y: 120, w: 240, kind: 'interface', stereo: 'interface', title: 'IMessageQueue', methods: ['+ PublishAsync(message)'] },
        { id: 'f-azure', x: 20, y: 230, w: 160, title: 'AzureFactory' },
        { id: 'f-aws', x: 330, y: 230, w: 160, title: 'AwsFactory' },
        { id: 'f-local', x: 640, y: 230, w: 160, title: 'LocalFactory' },
        { id: 'p-blob', x: 18, y: 360, w: 145, title: 'AzureBlobStorage' },
        { id: 'p-sb', x: 170, y: 360, w: 145, title: 'ServiceBusQueue' },
        { id: 'p-s3', x: 330, y: 360, w: 130, title: 'S3Storage' },
        { id: 'p-sqs', x: 470, y: 360, w: 130, title: 'SqsQueue' },
        { id: 'p-disk', x: 640, y: 360, w: 130, title: 'DiskStorage' },
        { id: 'p-mem', x: 780, y: 360, w: 160, title: 'InMemoryQueue' }
      ],
      frames: [{ x: 10, y: 215, w: 310, h: 200, label: '' }, { x: 320, y: 215, w: 290, h: 200, label: '' }, { x: 630, y: 215, w: 320, h: 200, label: '' }],
      edges: [
        { id: 'e-uses', from: 'client', to: 'af', type: 'aggregate', label: 'factory' },
        { id: 'e-is', from: 'af', to: 'is', type: 'dep', label: 'creates', via: [[660, 55], [660, 45]] },
        { id: 'e-iq', from: 'af', to: 'iq', type: 'dep', via: [[660, 85], [660, 150]] },
        { id: 'r-azure', from: 'f-azure', to: 'af', type: 'realize', via: [[100, 180], [475, 180]] },
        { id: 'r-aws', from: 'f-aws', to: 'af', type: 'realize', via: [[410, 180], [475, 180]] },
        { id: 'r-local', from: 'f-local', to: 'af', type: 'realize', via: [[720, 180], [475, 180]] },
        { id: 'n-blob', from: 'f-azure', to: 'p-blob', type: 'dep', via: [[95, 320]] },
        { id: 'n-sb', from: 'f-azure', to: 'p-sb', type: 'dep', via: [[160, 320], [242, 320]] },
        { id: 'n-s3', from: 'f-aws', to: 'p-s3', type: 'dep', via: [[395, 320]] },
        { id: 'n-sqs', from: 'f-aws', to: 'p-sqs', type: 'dep', via: [[470, 320], [535, 320]] },
        { id: 'n-disk', from: 'f-local', to: 'p-disk', type: 'dep', via: [[705, 320]] },
        { id: 'n-mem', from: 'f-local', to: 'p-mem', type: 'dep', via: [[780, 320], [860, 320]] }
      ],
      notes: [{ x: 20, y: 130, w: 280, text: 'The client never names a provider:\nit sees only the three interfaces.' }]
    },
    umlHighlight: st => ({ dim: KEYS.filter(k => k !== st.family).flatMap(k => ['f-' + k, 'p-' + F[k].s, 'p-' + F[k].q]) }),
    initState: () => ({ family: 'azure', created: false, uploaded: null, published: 0, invoice: 1041 }),
    layoutStates: [{ created: true, uploaded: 'x', published: 1 }],
    code: st => {
      const f = F[st.family];
      return `
public interface IBlobStorage { Task<Uri> UploadAsync(string name, byte[] data); } // @is
public interface IMessageQueue { Task PublishAsync(object message); } // @iq

public interface IInfrastructureFactory // @af
{
    IBlobStorage CreateStorage(); // @af-storage
    IMessageQueue CreateQueue(); // @af-queue
}

public sealed class AzureFactory(AzureOptions o) : IInfrastructureFactory // @f-azure
{
    public IBlobStorage CreateStorage() => new AzureBlobStorage(o.ConnectionString); // @f-azure-s
    public IMessageQueue CreateQueue() => new ServiceBusQueue(o.ConnectionString); // @f-azure-q
}

public sealed class AwsFactory(AwsOptions o) : IInfrastructureFactory // @f-aws
{
    public IBlobStorage CreateStorage() => new S3Storage(o.Region, o.Bucket); // @f-aws-s
    public IMessageQueue CreateQueue() => new SqsQueue(o.Region, o.QueueUrl); // @f-aws-q
}

public sealed class LocalFactory : IInfrastructureFactory // @f-local
{
    public IBlobStorage CreateStorage() => new DiskStorage("/tmp/invoices"); // @f-local-s
    public IMessageQueue CreateQueue() => new InMemoryQueue(); // @f-local-q
}

// Client: depends only on abstractions
public sealed class OrderProcessor(IInfrastructureFactory factory) // @client
{
    public async Task ProcessAsync(Order order) // @process
    {
        IBlobStorage storage = factory.CreateStorage(); // @create-s
        IMessageQueue queue = factory.CreateQueue(); // @create-q
        byte[] pdf = InvoicePdf.Render(order); // @render
        Uri url = await storage.UploadAsync($"inv-{order.Id}.pdf", pdf); // @upload
        await queue.PublishAsync(new InvoiceCreated(order.Id, url)); // @publish
    }
}

// Composition root: the ONLY place that picks a family
builder.Services.AddSingleton<IInfrastructureFactory, ${f.factory}>(); // @root`;
    },
    runtime: st => {
      const f = F[st.family];
      const objs = [
        { id: 'client', x: 15, y: 30, w: 190, label: ': OrderProcessor', sub: `order #${st.invoice}` },
        { id: 'factory', x: 270, y: 30, w: 190, label: `: ${f.factory}`, sub: 'as IInfrastructureFactory', cls: 'core' },
        { id: 'storage', x: 270, y: 140, w: 190, label: st.created ? `: ${f.storage}` : '(storage not created)', sub: st.created ? 'as IBlobStorage' : '', cls: st.created ? 'active' : 'ghost' },
        { id: 'queue', x: 270, y: 230, w: 190, label: st.created ? `: ${f.queue}` : '(queue not created)', sub: st.created ? 'as IMessageQueue' : '', cls: st.created ? 'active' : 'ghost' },
        { id: 'cloud-s', x: 520, y: 140, w: 210, round: true, label: `${f.label} storage`, sub: st.uploaded ? `inv-${st.invoice - 1}.pdf stored` : 'empty' },
        { id: 'cloud-q', x: 520, y: 230, w: 210, round: true, label: f.qn, sub: st.published ? `${st.published} message${st.published > 1 ? 's' : ''}` : 'no messages' }
      ];
      const links = [{ id: 'l-factory', from: 'client', to: 'factory', type: 'aggregate', label: 'factory' }];
      if (st.created) links.push({ id: 'l-storage', from: 'client', to: 'storage', type: 'assoc', via: [[110, 166]] }, { id: 'l-queue', from: 'client', to: 'queue', type: 'assoc', via: [[90, 256]] });
      links.push({ id: 'l-cs', from: 'storage', to: 'cloud-s', type: 'dep', dashed: true }, { id: 'l-cq', from: 'queue', to: 'cloud-q', type: 'dep', dashed: true });
      return { width: 750, height: 290, objects: objs, links, frames: [{ x: 255, y: 108, w: 490, h: 175, label: `${f.label} family` }] };
    },
    controls: api => {
      const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Family' },
        ...KEYS.map(k => h('button', { class: 'seg-btn', 'data-k': k, role: 'radio', onclick: () => { if (api.state.family !== k) api.run('family', k); } }, F[k].label)));
      return h('div', { class: 'ctl-row' },
        h('div', { class: 'ctl' }, h('span', null, 'Concrete factory (family)'), seg),
        h('div', { class: 'ctl ctl-actions' },
          h('button', { class: 'btn btn-primary', onclick: () => api.run('process') }, 'Process order'),
          h('button', { class: 'btn', onclick: () => api.run('mix') }, 'Try to mix families')));
    },
    updateControls: (root, st) => {
      root.querySelectorAll('.seg-btn').forEach(b => { const on = b.dataset.k === st.family; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    actions: {
      family: (st, k) => [{
        text: `<code>Program.cs</code> now registers <code>${F[k].factory}</code>. This is the only line that changed; <code>OrderProcessor</code> is the same compiled code.`,
        lines: ['root', 'f-' + k], uml: { nodes: ['f-' + k, 'af'], edges: ['r-' + k] }, rt: { objects: ['factory'] },
        after: x => { x.family = k; x.created = false; x.uploaded = null; x.published = 0; }, log: { text: `// family switched to ${F[k].label}`, kind: 'info' }
      }],
      process: st => {
        const f = F[st.family], k = st.family, id = st.invoice;
        return [
          { text: `<code>ProcessAsync(order #${id})</code> starts. The processor holds an <code>IInfrastructureFactory</code>; it doesn\u2019t know it is <code>${f.factory}</code>.`,
            lines: ['client', 'process'], uml: { nodes: ['client', 'af'], edges: ['e-uses'] }, rt: { objects: ['client', 'factory'], links: ['l-factory'] }, after: x => { x.created = false; } },
          { text: `<code>factory.CreateStorage()</code>: the ${f.label} factory returns a <code>${f.storage}</code>, typed as <code>IBlobStorage</code>.`,
            lines: ['create-s', 'af-storage', `f-${k}-s`], uml: { nodes: ['af', 'f-' + k, 'p-' + f.s], edges: ['e-uses', 'n-' + f.s, 'r-' + k] }, rt: { objects: ['factory', 'storage'] },
            msg: [{ from: 'client', to: 'factory', label: 'CreateStorage()' }, { on: 'uml', from: 'f-' + k, to: 'p-' + f.s, label: 'new' }] },
          { text: `<code>factory.CreateQueue()</code>: the <em>same</em> factory returns <code>${f.queue}</code>. Both products come from one family, so they are compatible by construction.`,
            lines: ['create-q', 'af-queue', `f-${k}-q`], uml: { nodes: ['af', 'f-' + k, 'p-' + f.q], edges: ['n-' + f.q, 'r-' + k] }, rt: { objects: ['factory', 'storage', 'queue'] },
            msg: [{ from: 'factory', to: 'queue', label: `new ${f.queue}`, kind: 'create' }, { on: 'uml', from: 'f-' + k, to: 'p-' + f.q, label: 'new' }], after: x => { x.created = true; } },
          { text: `The PDF is rendered and uploaded through <code>IBlobStorage.UploadAsync</code>.`,
            lines: ['render', 'upload', 'is'], uml: { nodes: ['client', 'is', 'p-' + f.s] }, rt: { objects: ['client', 'storage', 'cloud-s'], links: ['l-storage', 'l-cs'] },
            msg: [{ from: 'client', to: 'storage', label: 'UploadAsync(pdf)' }, { on: 'uml', from: 'client', to: 'is', label: 'UploadAsync' }],
            after: x => { x.uploaded = 'yes'; x.invoice = id + 1; }, log: `[${f.storage}] ${f.url}inv-${id}.pdf` },
          { text: `Finally <code>InvoiceCreated</code> is published through <code>IMessageQueue</code>, on ${f.qn}.`,
            lines: ['publish', 'iq'], uml: { nodes: ['client', 'iq', 'p-' + f.q] }, rt: { objects: ['client', 'queue', 'cloud-q'], links: ['l-queue', 'l-cq'] },
            msg: { from: 'queue', to: 'cloud-q', label: 'InvoiceCreated', kind: 'return' },
            after: x => { x.published++; }, log: { text: `[${f.queue}] InvoiceCreated #${id} published`, kind: 'ok' } }
        ];
      },
      mix: st => {
        const f = F[st.family];
        const other = F[st.family === 'aws' ? 'azure' : 'aws'];
        return [
          { text: `Suppose a developer wants <code>${f.storage}</code> but <code>${other.queue}</code>. Inside <code>OrderProcessor</code> there is no way to ask for that: the only creation API is the injected factory.`,
            lines: ['create-s', 'create-q'], uml: { nodes: ['client', 'af'], edges: ['e-uses'] }, rt: { objects: ['client', 'factory'] }, log: { text: `// wants ${f.storage} + ${other.queue}`, kind: 'info' } },
          { text: `<code>new ${other.queue}(...)</code> would require naming a concrete class and its credentials inside the client. That is exactly what code review and the architecture forbid; the factory makes the right thing the easy thing.`,
            lines: ['client'], uml: { nodes: ['p-' + other.q], dim: [] }, rt: { objects: ['client'] }, log: { text: `// mismatch prevented: every product comes from ${f.factory}`, kind: 'ok' } }
        ];
      }
    },
    quiz: [
      { q: 'What does an abstract factory create?', options: ['Exactly one kind of product, configured at runtime', 'A family of related products that must be used together', 'Subclasses of itself, one per product', 'Only singleton products'], answer: 1, explain: 'One creation method per product kind; one concrete factory per family.' },
      { q: 'Which .NET type is a classic Abstract Factory?', options: ['Activator.CreateInstance', 'DbProviderFactory', 'Lazy<T>', 'StringBuilder'], answer: 1, explain: 'DbProviderFactory creates matching connections, commands and parameters for one database provider.' },
      { q: 'Adding a new product kind (e.g. ICache) requires\u2026', options: ['Only a new concrete factory class for the cache', 'Changing the interface and every concrete factory', 'Only a change in the client', 'Only a new product class'], answer: 1, explain: 'This is the known weak spot of the pattern: families are open for extension, product kinds are not.' },
      { q: 'Factory Method vs Abstract Factory: which statement is true?', options: ['AF is an object given to the client, often made of FMs', 'FM creates whole families of products; AF creates just one', 'They never appear together in one design', 'AF requires the client to inherit from it'], answer: 0, explain: 'Abstract Factory works by composition; each Create method can itself be a factory method.' },
      { q: 'Where should the concrete factory be chosen?', options: ['Inside every client method', 'In the composition root (Program.cs / DI)', 'Inside the product classes', 'In a static field of each client class'], answer: 1, explain: 'Choosing the family once at the edge keeps the rest of the system provider-agnostic.' }
    ]
  });
})();
