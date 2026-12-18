DPS.patterns['abstract-factory'].without = {
  title: 'Without the pattern',
  intro: `<p>Without an abstract factory, the code that <em>uses</em> the infrastructure also <em>chooses</em> it. A configuration string is read and compared wherever a storage or a queue is needed. Each comparison is a small decision about the family, and nothing ensures that all those decisions agree.</p>`,
  naive: {
    label: 'if (cloud == ...) at each use',
    code: `
public sealed class OrderProcessor(IConfiguration cfg) // @client
{
    public async Task ProcessAsync(Order order) // @process
    {
        string cloud = cfg["Cloud"]; // "azure" | "aws" | "local" // @cloud

        IBlobStorage storage = cloud switch // @storage
        {
            "azure" => new AzureBlobStorage(cfg["Azure:Conn"]), // @storage
            "aws"   => new S3Storage(cfg["Aws:Region"], cfg["Aws:Bucket"]), // @storage
            _       => new DiskStorage("/tmp/invoices") // @storage
        };

        IMessageQueue queue = cfg["QueueProvider"] switch // a second setting! // @queue
        {
            "servicebus" => new ServiceBusQueue(cfg["Azure:Conn"]), // @queue
            "sqs"        => new SqsQueue(cfg["Aws:Region"], cfg["Aws:Queue"]), // @queue
            _            => new InMemoryQueue() // @queue
        };

        Uri url = await storage.UploadAsync($"inv-{order.Id}.pdf", Render(order)); // @use
        await queue.PublishAsync(new InvoiceCreated(order.Id, url)); // @use
    }
}

public sealed class RefundProcessor(IConfiguration cfg) // @refund
{
    // ...the same two switches, copied // @refund
}`,
    uml: { width: 640, height: 260, nodes: [
      { id: 'client', x: 20, y: 20, w: 200, title: 'OrderProcessor', methods: ['+ ProcessAsync(order)'] },
      { id: 'refund', x: 20, y: 150, w: 200, title: 'RefundProcessor' },
      { id: 'blob', x: 325, y: 10, w: 150, title: 'AzureBlobStorage' },
      { id: 's3', x: 330, y: 60, w: 140, title: 'S3Storage' },
      { id: 'disk', x: 330, y: 110, w: 140, title: 'DiskStorage' },
      { id: 'sb', x: 490, y: 10, w: 140, title: 'ServiceBusQueue' },
      { id: 'sqs', x: 490, y: 60, w: 140, title: 'SqsQueue' },
      { id: 'mem', x: 490, y: 110, w: 140, title: 'InMemoryQueue' },
      { id: 'gcs', x: 330, y: 190, w: 140, opt: true, title: 'GcsStorage' },
      { id: 'pubsub', x: 490, y: 190, w: 140, opt: true, title: 'PubSubQueue' }
    ], edges: [
      { id: 'e1', from: 'client', to: 'blob', type: 'dep' },
      { id: 'e2', from: 'client', to: 's3', type: 'dep' },
      { id: 'e3', from: 'client', to: 'disk', type: 'dep' },
      { id: 'e4', from: 'refund', to: 'disk', type: 'dep' },
      { id: 'e5', from: 'refund', to: 'gcs', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Abstract Factory',
    code: `
public interface IInfrastructureFactory // @af
{
    IBlobStorage CreateStorage(); // @af
    IMessageQueue CreateQueue(); // @af
}

public sealed class AzureFactory(AzureOptions o) : IInfrastructureFactory { /* blob + service bus */ } // @azure
public sealed class AwsFactory(AwsOptions o) : IInfrastructureFactory { /* s3 + sqs */ } // @aws
public sealed class LocalFactory : IInfrastructureFactory { /* disk + memory */ } // @local

public sealed class OrderProcessor(IInfrastructureFactory factory) // @client
{
    public async Task ProcessAsync(Order order) // @client
    {
        var storage = factory.CreateStorage(); // @use
        var queue = factory.CreateQueue(); // @use
        // ...upload, then publish // @use
    }
}

builder.Services.AddSingleton<IInfrastructureFactory, AzureFactory>(); // @root`,
    uml: { width: 640, height: 270, nodes: [
      { id: 'client', x: 20, y: 20, w: 180, title: 'OrderProcessor' },
      { id: 'refund', x: 20, y: 100, w: 180, title: 'RefundProcessor' },
      { id: 'af', x: 260, y: 20, w: 220, kind: 'interface', stereo: 'interface', title: 'IInfrastructureFactory', methods: ['+ CreateStorage()', '+ CreateQueue()'] },
      { id: 'azure', x: 20, y: 200, w: 130, title: 'AzureFactory' },
      { id: 'aws', x: 170, y: 200, w: 130, title: 'AwsFactory' },
      { id: 'local', x: 320, y: 200, w: 130, title: 'LocalFactory' },
      { id: 'gcp', x: 470, y: 200, w: 150, opt: true, title: 'GcpFactory' },
      { id: 'cache', x: 520, y: 20, w: 110, opt: true, kind: 'interface', stereo: 'new kind', title: 'ICache' }
    ], edges: [
      { id: 'e1', from: 'client', to: 'af', type: 'aggregate' },
      { id: 'e2', from: 'refund', to: 'af', type: 'aggregate' },
      { id: 'r1', from: 'azure', to: 'af', type: 'realize', via: [[85, 165], [370, 165]] },
      { id: 'r2', from: 'aws', to: 'af', type: 'realize', via: [[235, 165], [370, 165]] },
      { id: 'r3', from: 'local', to: 'af', type: 'realize', via: [[385, 165], [370, 165]] },
      { id: 'r4', from: 'gcp', to: 'af', type: 'realize', via: [[545, 165], [370, 165]] },
      { id: 'c1', from: 'af', to: 'cache', type: 'dep' }
    ] }
  },
  scenarios: [
    {
      label: 'Add Google Cloud (a new family)',
      text: 'A customer runs on GCP: Cloud Storage + Pub/Sub must be supported.',
      naive: { lines: ['storage', 'queue', 'refund'], nodes: ['client', 'refund'], show: ['client', 'refund', 'gcs', 'pubsub'], verdict: 'err', result: 'Every switch in every processor gets a new arm, and a new <code>"pubsub"</code> value must be added to a <em>second</em> setting. Forget one and that processor silently falls back to the local disk in production.', metrics: { 'switches edited': 4, 'classes reopened': 2 } },
      pattern: { lines: [], nodes: ['gcp'], show: ['gcp'], verdict: 'ok', result: 'Write <code>GcpFactory</code> (plus its two products) and change the registration line. No processor is touched.', added: `public sealed class GcpFactory(GcpOptions o) : IInfrastructureFactory
{
    public IBlobStorage CreateStorage() => new GcsStorage(o.Bucket);
    public IMessageQueue CreateQueue() => new PubSubQueue(o.Topic);
}`, metrics: { 'switches edited': 0, 'classes reopened': 0 } }
    },
    {
      label: 'Guarantee storage and queue match',
      text: 'An incident: production uploaded invoices to S3 but published events to Service Bus, because two settings disagreed.',
      naive: { lines: ['cloud', 'queue'], nodes: ['s3', 'sb'], verdict: 'err', result: 'The two choices are independent, so any combination compiles and starts. Nothing in the code expresses "these belong together".', metrics: { 'possible combinations': 9, 'valid combinations': 3 } },
      pattern: { lines: ['af', 'use'], nodes: ['af'], verdict: 'ok', result: 'Both products come from the <em>same</em> factory object. A mismatched pair cannot be expressed.', metrics: { 'possible combinations': 3, 'valid combinations': 3 } }
    },
    {
      label: 'Add a new product kind (ICache)',
      text: 'Each family should now also provide a distributed cache: Azure Cache for Redis, ElastiCache, in-memory.',
      naive: { lines: ['process', 'storage'], nodes: ['client', 'refund'], verdict: 'warn', result: 'A third switch is added wherever a cache is used. Bad, but no worse than before.', metrics: { 'places edited': 'every use' } },
      pattern: { lines: ['af', 'azure', 'aws', 'local'], nodes: ['af', 'azure', 'aws', 'local'], show: ['cache'], verdict: 'warn', result: 'This is the pattern\u2019s honest weak spot: <code>CreateCache()</code> must be added to the interface <em>and</em> to every concrete factory. Families are open for extension; product kinds are not.', metrics: { 'interface changed': 'yes', 'factories edited': 3 } }
    }
  ],
  smells: [
    ['Repeated switches on configuration', 'The same provider decision is re-made in every class that needs infrastructure.'],
    ['Inconsistent families', 'Related choices live in separate settings and separate switches, so they can disagree.'],
    ['Client knows constructors and credentials', 'Business code reads connection strings and regions it should never see.']
  ],
  solid: [
    ['dip', 'restored', 'Without it, the processor creates concrete cloud classes. With it, it depends only on <code>IInfrastructureFactory</code> and product interfaces.'],
    ['ocp', 'restored', 'New families are new classes. (New product kinds are not: see the third change request.)'],
    ['srp', 'restored', 'Choosing and configuring infrastructure moves out of the business workflow into factories and the composition root.'],
    ['isp', 'tension', 'If the factory keeps growing (storage, queue, cache, secrets, email...), clients depend on methods they never call. Split it into smaller factories.'],
    ['lsp', 'supports', 'Every factory must return products that honor the same contracts, or the client\u2019s workflow breaks for one family.']
  ],
  takeaway: '<p>The pattern turns many scattered decisions into <strong>one</strong> decision: which family. Use it when products must <em>match</em>. If they don\u2019t need to match, separate factories or plain DI registrations are simpler.</p>'
};
