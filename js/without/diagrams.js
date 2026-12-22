/* Class diagrams for the "Without the pattern" and "Violation vs fix" comparisons.
   For each scenario: [naive highlighted nodes, naive new nodes, pattern highlighted nodes, pattern new nodes]. */
(function () {
  const waiting = {}; // page id -> its diagrams, until the page is loaded
  const attach = (id, ...diagrams) => { waiting[id] = diagrams; };
  /* Called by js/loader.js each time pages have been loaded. */
  DPS.addCompareDiagrams = function () {
    for (const [id, [naiveUml, patternUml, perScenario]] of Object.entries(waiting)) {
      const def = DPS.patterns[id] && DPS.patterns[id].without;
      if (!def) continue;
      delete waiting[id];
      def.naive.uml = naiveUml;
      def.pattern.uml = patternUml;
      perScenario.forEach(([nn, ns, pn, ps], i) => {
        const s = def.scenarios[i];
        if (!s) return;
        Object.assign(s.naive, { nodes: nn, show: ns || nn });
        Object.assign(s.pattern, { nodes: pn, show: ps || pn });
      });
    }
  };
  const realizeVia = (cx, y, ix) => [[cx, y], [ix, y]];

  /* ---------- Strategy ---------- */
  attach('strategy',
    { width: 600, height: 240, nodes: [
      { id: 'calc', x: 20, y: 20, w: 260, title: 'ShippingCalculator', methods: ['+ Quote(order, method)', '+ DeliveryEstimate(method)'] },
      { id: 'enum', x: 360, y: 20, w: 200, kind: 'interface', stereo: 'enum', title: 'ShippingMethod', fields: ['Standard', 'Express', 'Eco'] },
      { id: 'sameday', x: 360, y: 180, w: 200, opt: true, stereo: 'enum value', title: 'SameDay' },
      { id: 'invoice', x: 20, y: 160, w: 260, title: 'InvoiceService', methods: ['+ ShippingLine(method)'] }
    ], edges: [
      { id: 'e1', from: 'calc', to: 'enum', type: 'dep', label: 'switch' },
      { id: 'e2', from: 'invoice', to: 'enum', type: 'dep', label: 'switch' }
    ] },
    { width: 800, height: 270, nodes: [
      { id: 'calc', x: 20, y: 20, w: 210, title: 'ShippingCalculator', methods: ['+ Quote(order)'] },
      { id: 'invoice', x: 20, y: 150, w: 210, title: 'InvoiceService', methods: ['+ ShippingLine(s)'] },
      { id: 'iface', x: 380, y: 20, w: 250, kind: 'interface', stereo: 'interface', title: 'IShippingStrategy', methods: ['+ Calculate(order)', '+ DisplayName', '+ DeliveryEstimate'] },
      { id: 'std', x: 250, y: 200, w: 130, title: 'Standard' },
      { id: 'exp', x: 390, y: 200, w: 130, title: 'Express' },
      { id: 'eco', x: 530, y: 200, w: 130, title: 'Eco' },
      { id: 'sameday', x: 670, y: 200, w: 120, opt: true, title: 'SameDay' }
    ], edges: [
      { id: 'e1', from: 'calc', to: 'iface', type: 'aggregate' },
      { id: 'e2', from: 'invoice', to: 'iface', type: 'dep', via: [[300, 176]] },
      { id: 'r1', from: 'std', to: 'iface', type: 'realize', via: realizeVia(315, 170, 505) },
      { id: 'r2', from: 'exp', to: 'iface', type: 'realize', via: realizeVia(455, 170, 505) },
      { id: 'r3', from: 'eco', to: 'iface', type: 'realize', via: realizeVia(595, 170, 505) },
      { id: 'r4', from: 'sameday', to: 'iface', type: 'realize', via: realizeVia(730, 170, 505) }
    ] },
    [
      [['calc', 'enum', 'invoice', 'sameday'], null, ['sameday'], null],
      [['calc'], [], ['exp'], []],
      [['calc', 'enum'], [], ['eco', 'calc'], []],
      [['enum'], [], ['iface'], []]
    ]);

  /* ---------- Observer ---------- */
  attach('observer',
    { width: 720, height: 240, nodes: [
      { id: 'ticker', x: 230, y: 20, w: 240, title: 'StockTicker', methods: ['+ SetPrice(price)'] },
      { id: 'display', x: 20, y: 180, w: 150, title: 'PriceDisplay' },
      { id: 'alerts', x: 190, y: 180, w: 150, title: 'AlertService' },
      { id: 'audit', x: 360, y: 180, w: 150, title: 'AuditLog' },
      { id: 'push', x: 530, y: 180, w: 170, opt: true, title: 'PushNotifier' }
    ], edges: [
      { id: 'e1', from: 'ticker', to: 'display', type: 'assoc', label: 'Show()' },
      { id: 'e2', from: 'ticker', to: 'alerts', type: 'assoc', label: 'Check()' },
      { id: 'e3', from: 'ticker', to: 'audit', type: 'assoc', label: 'Write()' },
      { id: 'e4', from: 'ticker', to: 'push', type: 'assoc', label: 'Send()' }
    ] },
    { width: 840, height: 250, nodes: [
      { id: 'ticker', x: 20, y: 20, w: 260, title: 'StockTicker', fields: ['- observers: List<IStockObserver>'], methods: ['+ Subscribe(o)'] },
      { id: 'iface', x: 420, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'IStockObserver', methods: ['+ Update(symbol, price)'] },
      { id: 'display', x: 170, y: 190, w: 150, title: 'PriceDisplay' },
      { id: 'alerts', x: 335, y: 190, w: 150, title: 'AlertService' },
      { id: 'audit', x: 500, y: 190, w: 150, title: 'AuditLog' },
      { id: 'push', x: 665, y: 190, w: 160, opt: true, title: 'PushNotifier' }
    ], edges: [
      { id: 'e1', from: 'ticker', to: 'iface', type: 'aggregate', label: '0..*' },
      { id: 'r1', from: 'display', to: 'iface', type: 'realize', via: realizeVia(245, 150, 540) },
      { id: 'r2', from: 'alerts', to: 'iface', type: 'realize', via: realizeVia(410, 150, 540) },
      { id: 'r3', from: 'audit', to: 'iface', type: 'realize', via: realizeVia(575, 150, 540) },
      { id: 'r4', from: 'push', to: 'iface', type: 'realize', via: realizeVia(745, 150, 540) }
    ] },
    [
      [['ticker', 'push'], ['push'], ['push'], ['push']],
      [['ticker', 'alerts'], [], ['alerts'], []],
      [['ticker', 'audit', 'alerts'], [], ['ticker', 'display'], []],
      [['alerts', 'audit'], [], ['ticker', 'alerts'], []]
    ]);

  /* ---------- Factory Method ---------- */
  attach('factory-method',
    { width: 680, height: 240, nodes: [
      { id: 'svc', x: 190, y: 20, w: 290, title: 'NotificationService', methods: ['+ Notify(channel, to, msg)'] },
      { id: 'email', x: 20, y: 180, w: 200, title: 'EmailNotification' },
      { id: 'sms', x: 240, y: 180, w: 200, title: 'SmsNotification' },
      { id: 'push', x: 460, y: 180, w: 200, opt: true, title: 'PushNotification' }
    ], edges: [
      { id: 'e1', from: 'svc', to: 'email', type: 'dep', label: 'new' },
      { id: 'e2', from: 'svc', to: 'sms', type: 'dep', label: 'new' },
      { id: 'e3', from: 'svc', to: 'push', type: 'dep', label: 'new' }
    ] },
    { width: 720, height: 310, nodes: [
      { id: 'creator', x: 20, y: 20, w: 280, title: 'NotificationService', abstract: true, methods: ['~# CreateNotification()', '+ Notify(to, msg)'] },
      { id: 'iface', x: 440, y: 20, w: 240, kind: 'interface', stereo: 'interface', title: 'INotification' },
      { id: 'email-c', x: 160, y: 120, w: 160, title: 'EmailService' },
      { id: 'sms-c', x: 160, y: 185, w: 160, title: 'SmsService' },
      { id: 'push-c', x: 160, y: 250, w: 160, opt: true, title: 'PushService' },
      { id: 'email-p', x: 440, y: 120, w: 190, title: 'EmailNotification' },
      { id: 'sms-p', x: 440, y: 185, w: 190, title: 'SmsNotification' },
      { id: 'push-p', x: 440, y: 250, w: 190, opt: true, title: 'PushNotification' }
    ], edges: [
      { id: 'u', from: 'creator', to: 'iface', type: 'dep', label: 'uses' },
      ...['email', 'sms', 'push'].flatMap((k, i) => {
        const y = 134 + i * 65;
        return [
          { id: 'i-' + k, from: k + '-c', to: 'creator', type: 'inherit', via: [[40, y]] },
          { id: 'r-' + k, from: k + '-p', to: 'iface', type: 'realize', via: [[660, y]] },
          { id: 'n-' + k, from: k + '-c', to: k + '-p', type: 'dep', label: 'creates' }
        ];
      })
    ] },
    [
      [['svc', 'push'], ['push'], ['push-c', 'push-p'], ['push-c', 'push-p']],
      [['svc'], [], ['creator'], []],
      [['svc', 'email'], [], ['creator'], []],
      [['svc'], [], ['email-c'], []]
    ]);

  /* ---------- Decorator ---------- */
  attach('decorator',
    { width: 640, height: 260, nodes: [
      { id: 'class', x: 180, y: 20, w: 280, title: 'WeatherApiClient', fields: ['logging + caching', 'retries + HTTP'], methods: ['+ GetForecastAsync(city)'] },
      { id: 'http', x: 20, y: 200, w: 140, title: 'HttpClient' },
      { id: 'cache', x: 180, y: 200, w: 140, title: 'IMemoryCache' },
      { id: 'logger', x: 340, y: 200, w: 120, title: 'ILogger' },
      { id: 'meter', x: 480, y: 200, w: 140, opt: true, title: 'Histogram' }
    ], edges: [
      { id: 'e1', from: 'class', to: 'http', type: 'assoc' },
      { id: 'e2', from: 'class', to: 'cache', type: 'assoc' },
      { id: 'e3', from: 'class', to: 'logger', type: 'assoc' },
      { id: 'e4', from: 'class', to: 'meter', type: 'assoc' }
    ] },
    { width: 820, height: 220, nodes: [
      { id: 'client', x: 10, y: 60, w: 90, title: 'Client' },
      { id: 'log', x: 130, y: 60, w: 140, title: 'Logging' },
      { id: 'cache', x: 300, y: 60, w: 140, title: 'Caching' },
      { id: 'retry', x: 470, y: 60, w: 130, title: 'Retry' },
      { id: 'api', x: 630, y: 60, w: 170, title: 'WeatherApiClient' },
      { id: 'metrics', x: 300, y: 160, w: 140, opt: true, title: 'Metrics' }
    ], edges: [
      { id: 'c0', from: 'client', to: 'log', type: 'assoc' },
      { id: 'c1', from: 'log', to: 'cache', type: 'aggregate' },
      { id: 'c2', from: 'cache', to: 'retry', type: 'aggregate' },
      { id: 'c3', from: 'retry', to: 'api', type: 'aggregate' }
    ], notes: [{ x: 470, y: 150, w: 330, text: 'Every box implements IWeatherService\nand wraps the next one.' }] },
    [
      [['class', 'cache'], [], ['cache'], []],
      [['class', 'meter'], ['meter'], ['metrics'], ['metrics']],
      [['class', 'logger'], [], ['log', 'cache'], []],
      [['class', 'cache'], [], ['cache'], []]
    ]);

  /* ---------- SRP ---------- */
  attach('srp',
    { width: 660, height: 290, nodes: [
      { id: 'employee', x: 200, y: 20, w: 240, title: 'Employee', methods: ['+ CalculatePay()', '+ ReportHours()', '+ Save(db)', '- RegularHours()'] },
      { id: 'cfo', x: 20, y: 220, w: 160, kind: 'actor', stereo: 'actor', title: 'Accounting' },
      { id: 'coo', x: 240, y: 220, w: 160, kind: 'actor', stereo: 'actor', title: 'HR' },
      { id: 'cto', x: 460, y: 220, w: 180, kind: 'actor', stereo: 'actor', title: 'DBAs' }
    ], edges: [
      { id: 'a1', from: 'cfo', to: 'employee', type: 'dep', label: 'pay' },
      { id: 'a2', from: 'coo', to: 'employee', type: 'dep', label: 'hours' },
      { id: 'a3', from: 'cto', to: 'employee', type: 'dep', label: 'schema' }
    ] },
    { width: 680, height: 300, nodes: [
      { id: 'cfo', x: 20, y: 20, w: 190, kind: 'actor', stereo: 'actor', title: 'Accounting' },
      { id: 'coo', x: 240, y: 20, w: 190, kind: 'actor', stereo: 'actor', title: 'HR' },
      { id: 'cto', x: 460, y: 20, w: 200, kind: 'actor', stereo: 'actor', title: 'DBAs' },
      { id: 'pay', x: 20, y: 120, w: 190, title: 'PayCalculator' },
      { id: 'report', x: 240, y: 120, w: 190, title: 'HourReporter' },
      { id: 'repo', x: 460, y: 120, w: 200, title: 'EmployeeRepository' },
      { id: 'data', x: 240, y: 230, w: 190, kind: 'interface', stereo: 'record', title: 'EmployeeData' }
    ], edges: [
      { id: 'a1', from: 'cfo', to: 'pay', type: 'dep' },
      { id: 'a2', from: 'coo', to: 'report', type: 'dep' },
      { id: 'a3', from: 'cto', to: 'repo', type: 'dep' },
      { id: 'd1', from: 'pay', to: 'data', type: 'dep' },
      { id: 'd2', from: 'report', to: 'data', type: 'dep' },
      { id: 'd3', from: 'repo', to: 'data', type: 'dep' }
    ] },
    [
      [['employee', 'cfo', 'coo'], [], ['pay', 'cfo'], []],
      [['employee', 'cto', 'cfo', 'coo'], [], ['repo', 'cto'], []],
      [['employee', 'cfo', 'coo'], [], ['pay', 'report'], []]
    ]);

  /* ---------- OCP ---------- */
  attach('ocp',
    { width: 700, height: 250, nodes: [
      { id: 'exporter', x: 200, y: 20, w: 280, title: 'ReportExporter', methods: ['+ Export(report, format)', '+ ContentType(format)'] },
      { id: 'pdf', x: 20, y: 190, w: 150, title: '"pdf" branch' },
      { id: 'csv', x: 190, y: 190, w: 150, title: '"csv" branch' },
      { id: 'json', x: 360, y: 190, w: 150, title: '"json" branch' },
      { id: 'xlsx', x: 530, y: 190, w: 150, opt: true, title: '"xlsx" branch' }
    ], edges: ['pdf', 'csv', 'json', 'xlsx'].map(k => ({ id: 'e-' + k, from: 'exporter', to: k, type: 'dep', label: 'switch' })) },
    { width: 820, height: 320, nodes: [
      { id: 'exporter', x: 20, y: 20, w: 240, title: 'ReportExporter', methods: ['+ Export(report, format)'] },
      { id: 'iface', x: 400, y: 20, w: 250, kind: 'interface', stereo: 'interface', title: 'IReportFormatter', methods: ['+ Format', '+ ContentType', '+ Write(report)'] },
      { id: 'pdf', x: 160, y: 200, w: 140, title: 'PdfFormatter' },
      { id: 'csv', x: 315, y: 200, w: 140, title: 'CsvFormatter' },
      { id: 'json', x: 470, y: 200, w: 140, title: 'JsonFormatter' },
      { id: 'xlsx', x: 625, y: 200, w: 150, opt: true, title: 'XlsxFormatter' },
      { id: 'plugin', x: 625, y: 260, w: 170, opt: true, stereo: 'plugin', title: 'CustomerXml' }
    ], edges: [
      { id: 'e1', from: 'exporter', to: 'iface', type: 'aggregate', label: '0..*' },
      { id: 'r1', from: 'pdf', to: 'iface', type: 'realize', via: realizeVia(230, 170, 525) },
      { id: 'r2', from: 'csv', to: 'iface', type: 'realize', via: realizeVia(385, 170, 525) },
      { id: 'r3', from: 'json', to: 'iface', type: 'realize', via: realizeVia(540, 170, 525) },
      { id: 'r4', from: 'xlsx', to: 'iface', type: 'realize', via: realizeVia(700, 170, 525) },
      { id: 'r5', from: 'plugin', to: 'iface', type: 'realize', via: [[805, 290], [805, 60]] }
    ] },
    [
      [['exporter', 'xlsx'], ['xlsx'], ['xlsx'], ['xlsx']],
      [['exporter'], [], ['plugin'], ['plugin']],
      [['exporter'], [], ['iface', 'pdf', 'csv', 'json'], []]
    ]);

  /* ---------- LSP ---------- */
  attach('lsp',
    { width: 780, height: 280, nodes: [
      { id: 'rect', x: 20, y: 20, w: 220, title: 'Rectangle', methods: ['+ virtual Width { get; set; }', '+ virtual Height { get; set; }'] },
      { id: 'square', x: 20, y: 190, w: 220, title: 'Square', methods: ['+ override Width { set; }', '+ override Height { set; }'] },
      { id: 'resize', x: 300, y: 30, w: 170, kind: 'interface', stereo: 'caller', title: 'Resize(r)' },
      { id: 'icoll', x: 560, y: 20, w: 200, kind: 'interface', stereo: 'interface', title: 'ICollection<T>', methods: ['+ Add(item)'] },
      { id: 'array', x: 560, y: 190, w: 200, title: 'T[] (array)', methods: ['Add() throws!'] },
      { id: 'add', x: 300, y: 200, w: 170, kind: 'interface', stereo: 'caller', title: 'AddDefaults(c)' }
    ], edges: [
      { id: 'i1', from: 'square', to: 'rect', type: 'inherit' },
      { id: 'u1', from: 'resize', to: 'rect', type: 'assoc' },
      { id: 'i2', from: 'array', to: 'icoll', type: 'realize' },
      { id: 'u2', from: 'add', to: 'icoll', type: 'assoc' }
    ] },
    { width: 780, height: 270, nodes: [
      { id: 'shape', x: 140, y: 20, w: 200, title: 'Shape', abstract: true, methods: ['~+ Area'] },
      { id: 'rect', x: 20, y: 190, w: 200, kind: 'interface', stereo: 'record', title: 'Rectangle(W, H)' },
      { id: 'square', x: 260, y: 190, w: 200, kind: 'interface', stereo: 'record', title: 'Square(Side)' },
      { id: 'enumerable', x: 540, y: 20, w: 220, kind: 'interface', stereo: 'interface', title: 'IEnumerable<T>' },
      { id: 'withdefaults', x: 540, y: 190, w: 220, kind: 'interface', stereo: 'caller', title: 'WithDefaults(tags)' }
    ], edges: [
      { id: 'i1', from: 'rect', to: 'shape', type: 'inherit', via: realizeVia(120, 140, 240) },
      { id: 'i2', from: 'square', to: 'shape', type: 'inherit', via: realizeVia(360, 140, 240) },
      { id: 'u2', from: 'withdefaults', to: 'enumerable', type: 'assoc', label: 'reads only' }
    ] },
    [
      [['square', 'rect', 'resize'], [], ['rect', 'square', 'shape'], []],
      [['array', 'icoll', 'add'], [], ['enumerable', 'withdefaults'], []],
      [['resize', 'square'], [], ['shape'], []]
    ]);

  /* ---------- ISP ---------- */
  attach('isp',
    { width: 740, height: 300, nodes: [
      { id: 'iface', x: 220, y: 20, w: 260, kind: 'interface', stereo: 'interface', title: 'IMultiFunctionDevice', methods: ['+ Print(d)', '+ Scan()', '+ Fax(d, number)', '+ Staple(copies)'] },
      { id: 'office', x: 60, y: 230, w: 200, title: 'OfficeMachine' },
      { id: 'basic', x: 300, y: 230, w: 200, title: 'BasicPrinter', fields: ['3 members throw!'] },
      { id: 'client', x: 540, y: 40, w: 180, title: 'InvoicePrinter', methods: ['uses Print() only'] }
    ], edges: [
      { id: 'r1', from: 'office', to: 'iface', type: 'realize' },
      { id: 'r2', from: 'basic', to: 'iface', type: 'realize' },
      { id: 'u1', from: 'client', to: 'iface', type: 'assoc' }
    ] },
    { width: 880, height: 300, nodes: [
      { id: 'client', x: 20, y: 20, w: 170, title: 'InvoicePrinter' },
      { id: 'iprinter', x: 230, y: 20, w: 140, kind: 'interface', stereo: 'interface', title: 'IPrinter' },
      { id: 'iscanner', x: 390, y: 20, w: 140, kind: 'interface', stereo: 'interface', title: 'IScanner' },
      { id: 'ifax', x: 550, y: 20, w: 140, kind: 'interface', stereo: 'interface', title: 'IFax' },
      { id: 'istapler', x: 710, y: 20, w: 150, kind: 'interface', stereo: 'interface', title: 'IStapler' },
      { id: 'basic', x: 210, y: 220, w: 180, title: 'BasicPrinter' },
      { id: 'office', x: 560, y: 220, w: 200, title: 'OfficeMachine' }
    ], edges: [
      { id: 'u1', from: 'client', to: 'iprinter', type: 'assoc' },
      { id: 'r0', from: 'basic', to: 'iprinter', type: 'realize', via: [[300, 140]] },
      { id: 'r1', from: 'office', to: 'iprinter', type: 'realize', via: [[600, 170], [340, 170]] },
      { id: 'r2', from: 'office', to: 'iscanner', type: 'realize', via: [[630, 150], [460, 150]] },
      { id: 'r3', from: 'office', to: 'ifax', type: 'realize', via: [[660, 130], [620, 130]] },
      { id: 'r4', from: 'office', to: 'istapler', type: 'realize', via: [[720, 130], [785, 130]] }
    ] },
    [
      [['basic', 'iface'], [], ['basic', 'iprinter'], []],
      [['iface', 'office', 'basic', 'client'], [], ['ifax', 'office'], []],
      [['client', 'iface'], [], ['client', 'iprinter'], []]
    ]);

  /* ---------- DIP ---------- */
  attach('dip',
    { width: 760, height: 320, frames: [
      { x: 20, y: 10, w: 520, h: 130, label: 'Shop.Domain (business rules)' },
      { x: 20, y: 180, w: 520, h: 130, label: 'Shop.Infrastructure (details)', cls: 'infra' }
    ], nodes: [
      { id: 'svc', x: 150, y: 50, w: 240, title: 'OrderService', methods: ['+ PlaceAsync(order)'] },
      { id: 'sql', x: 40, y: 225, w: 220, title: 'SqlOrderRepository' },
      { id: 'smtp', x: 300, y: 225, w: 220, title: 'SmtpEmailSender' },
      { id: 'clock', x: 580, y: 55, w: 160, kind: 'interface', stereo: 'static', title: 'DateTime.UtcNow' }
    ], edges: [
      { id: 'd1', from: 'svc', to: 'sql', type: 'dep', label: 'new' },
      { id: 'd2', from: 'svc', to: 'smtp', type: 'dep', label: 'new' },
      { id: 'd3', from: 'svc', to: 'clock', type: 'dep' }
    ] },
    { width: 900, height: 330, frames: [
      { x: 20, y: 10, w: 720, h: 150, label: 'Shop.Domain (owns the abstractions)' },
      { x: 20, y: 200, w: 720, h: 120, label: 'Shop.Infrastructure (implements them)', cls: 'infra' }
    ], nodes: [
      { id: 'svc', x: 40, y: 60, w: 220, title: 'OrderService', methods: ['+ PlaceAsync(order)'] },
      { id: 'repoI', x: 290, y: 60, w: 200, kind: 'interface', stereo: 'interface', title: 'IOrderRepository' },
      { id: 'notifI', x: 520, y: 60, w: 200, kind: 'interface', stereo: 'interface', title: 'ICustomerNotifier' },
      { id: 'time', x: 760, y: 60, w: 130, abstract: true, stereo: '.NET 8', title: 'TimeProvider' },
      { id: 'postgres', x: 40, y: 245, w: 220, opt: true, title: 'PostgresOrderRepository' },
      { id: 'sql', x: 290, y: 245, w: 200, title: 'SqlOrderRepository' },
      { id: 'email', x: 520, y: 245, w: 200, title: 'EmailNotifier' }
    ], edges: [
      { id: 'u1', from: 'svc', to: 'repoI', type: 'assoc' },
      { id: 'u2', from: 'svc', to: 'notifI', type: 'assoc', via: [[150, 38], [620, 38]] },
      { id: 'u3', from: 'svc', to: 'time', type: 'assoc', via: [[120, 30], [825, 30]] },
      { id: 'r1', from: 'sql', to: 'repoI', type: 'realize' },
      { id: 'r2', from: 'email', to: 'notifI', type: 'realize' },
      { id: 'r3', from: 'postgres', to: 'repoI', type: 'realize', via: [[150, 180], [360, 180]] }
    ] },
    [
      [['svc', 'sql', 'smtp', 'clock'], [], ['svc', 'repoI', 'notifI', 'time'], []],
      [['svc', 'sql'], [], ['postgres'], ['postgres']],
      [['svc', 'sql', 'smtp'], [], ['sql', 'email', 'repoI', 'notifI'], []]
    ]);
})();
