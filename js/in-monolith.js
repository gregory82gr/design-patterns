/* "In a monolith": the short block on the Learn tab of every microservices pattern. It says why one program
   does not need the pattern, or when it does, with the shop of the first lesson (js/patterns/monolith-to-services.js).
   need: 'no', 'some', 'yes' or 'start' (see LABELS). why and but are HTML; code is C#. */
window.DPS = window.DPS || {};
(function () {
  DPS.monolithLabels = { no: 'Not needed', some: 'Only at its edges', yes: 'Useful there too', start: 'It starts from one' };
  DPS.inMonolith = {
    'api-gateway': {
      need: 'no',
      why: `<p>A monolith is already one address. The app of the shop calls one program, and that program collects everything the screen needs with a few method calls. Sign-in is checked once, for the whole program.</p>`,
      code: `app.UseAuthentication();   // once, for every part of the shop
app.UseAuthorization();

app.MapGet("/product/{id}", (int id, Catalog catalog, Stock stock) =>
    new { Product = catalog.Get(id), Left = stock.CountOf(id) });`,
      but: `When the monolith runs in several copies, it needs a load balancer in front. That one only shares the visitors among equal copies. It doesn\u2019t have to know which part does what.`
    },
    timeout: {
      need: 'some',
      why: `<p>Orders asks Stock with a method call. It runs at once, in the same program. The answer can\u2019t get lost, and Stock can\u2019t be switched off while Orders is running. There is nobody to wait for.</p>`,
      code: `var left = stock.CountOf(productId);   // returns or throws, no network`,
      but: `As soon as the monolith calls something <b>outside</b> itself, such as the bank or a courier, it needs a timeout there. The same is true for slow database queries, and database libraries usually have a limit already.`
    },
    retry: {
      need: 'some',
      why: `<p>When a method call inside one program fails, the reason is usually a bug or wrong data. Call it again and it fails again, in the same way. A retry helps only with problems that pass by themselves, and most of those live on the network.</p>`,
      code: `stock.TakeOne(productId);   // "no items left" is still true on the second try`,
      but: `The database is on the network too, even for a monolith. EF Core can repeat a command after a short connection problem, with <code>EnableRetryOnFailure()</code>. Calls to the bank or the email provider also deserve a careful retry.`
    },
    'circuit-breaker': {
      need: 'some',
      why: `<p>A breaker protects you from a part that is down while you are still running. In one program that hardly happens: Orders and Stock start together and stop together. There is no moment when it makes sense to stop calling Stock for a while.</p>`,
      code: `// Same process: if this line can run, Stock is there.
stock.TakeOne(productId);`,
      but: `A courier\u2019s price service can be down for an hour, whoever is calling it. A monolith that asks for shipping prices at checkout needs a breaker around <b>that</b> call as much as any service does.`
    },
    bulkhead: {
      need: 'yes',
      why: `<p>A monolith can need this one even <b>more</b>. All its parts share the same threads, memory and database connections, so ten heavy reports can leave nothing for the customers who want to pay. You don\u2019t need a second service to stop that. A limit inside the program is enough.</p>`,
      code: `private static readonly SemaphoreSlim ReportSlots = new(2);   // two reports at a time

public async Task<Report> MonthlyReport(int month)
{
    await ReportSlots.WaitAsync();
    try { return await reports.Build(month); }
    finally { ReportSlots.Release(); }
}`,
      but: `This limit controls how many reports run, not what one of them does. A single report that uses all the memory still takes the whole program down. Only a separate process stops that.`,
      butTitle: 'What it can\u2019t do there'
    },
    'cache-aside': {
      need: 'yes',
      why: `<p>This pattern is not about services at all. A database that answers the same question a thousand times a minute gets tired in a monolith too. If the shop runs as one copy, the memory of the program is enough, and there is no extra server to look after.</p>`,
      code: `var product = await cache.GetOrCreateAsync($"product:{id}", entry =>
{
    entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
    return db.Products.FirstOrDefaultAsync(p => p.Id == id);
});`,
      but: `With several copies of the monolith, each one has its own memory, and they can disagree about a price for a while. Then a shared cache such as Redis makes sense. With services there is one more reason: the cache also saves trips over the network.`,
      butTitle: 'What changes when it grows'
    },
    outbox: {
      need: 'some',
      why: `<p>In one program, Orders doesn\u2019t have to send Shipping a message. The order and the work for Shipping go into the same database, in one transaction. There is no gap in which one can be saved and the other lost.</p>`,
      code: `db.Orders.Add(order);
db.ShippingTasks.Add(new ShippingTask(order));
await db.SaveChangesAsync();   // both, or neither`,
      but: `When the order must also cause something <b>outside</b> the database, such as an email or a message to another company, the gap is back. The outbox closes it in a monolith in the same way.`
    },
    inbox: {
      need: 'some',
      why: `<p>A method that is called once runs once. No broker stands between Orders and Shipping that could deliver the same call again, so there is no repeat to recognize.</p>`,
      code: `shipping.Prepare(order.Id);   // one call, one parcel`,
      but: `Payment companies tell you \u201Cthis order was paid\u201D by calling an address of your shop, a <em>webhook</em>, and they may do it twice. A monolith has to remember which of these calls it has already handled, exactly like a service.`
    },
    'dead-letter': {
      need: 'some',
      why: `<p>When a method call fails, the exception goes straight back to the caller. The customer sees an error, the log has the details, and nothing is left waiting. A message is different: its sender left long ago, so a failed one needs a place to go.</p>`,
      code: `try { invoices.Create(order); }
catch (InvalidAddressException e) { return Results.BadRequest(e.Message); }   // the caller hears it now`,
      but: `Many monoliths do some work later, in the background, such as sending emails at night. A job that fails every time needs a place aside there too. Often a table with the failed jobs is enough.`
    },
    'saga-orchestration': {
      need: 'no',
      why: `<p>This is the biggest gift of one database. The order and the stock change in <b>one transaction</b>. If any step fails, the database undoes all of them. You don\u2019t write a single line to give the item back.</p>`,
      code: `await using var transaction = await db.Database.BeginTransactionAsync();
await stock.TakeOne(productId);
await orders.Save(productId);
await invoices.Create(productId);     // if this throws, everything above is undone
await transaction.CommitAsync();`,
      but: `The database can undo only its own changes. If the card was charged by a bank outside, somebody has to give the money back, in a monolith too. With one such step, a few lines of code are enough. With many, the idea of a saga helps there as well.`
    },
    'saga-choreography': {
      need: 'no',
      why: `<p>The parts of a monolith can also react to each other\u2019s events. The difference is that everything happens inside <b>one transaction</b>. If Stock says no, the order disappears too, and nobody has to announce that something must be undone.</p>`,
      code: `await using var transaction = await db.Database.BeginTransactionAsync();
await orders.Save(order);
await events.Publish(new OrderPlaced(order.Id));   // Stock and Invoices react now, in here
await transaction.CommitAsync();`,
      but: `Such events inside one program are still a good idea, because they keep the parts from knowing each other. That is <a href="#/gof/observer">Observer</a>. It becomes a saga only when each listener has its own database.`
    },
    sidecar: {
      need: 'no',
      why: `<p>A sidecar saves you from writing the same thing in ten services and three languages. A monolith is one program in one language. You add logging, metrics and encryption once, and every part has them.</p>`,
      code: `app.UseHttpsRedirection();   // one place, for the whole shop
app.UseHttpLogging();
app.UseRateLimiter();`,
      but: `An old monolith that nobody dares to change can still get a helper beside it, for example one that adds encryption in front of it or collects its log files.`
    },
    'strangler-fig': {
      need: 'start',
      why: `<p>This pattern is the way <b>out</b> of a monolith, so without one there is nothing to replace. But if your monolith works well, you don\u2019t need to leave it. And when only one part is bad, you can replace that part <b>inside</b> the program: put an interface in front of it, write the new version behind the interface, then switch.</p>`,
      code: `if (settings.UseNewInvoices)
    services.AddScoped<IInvoices, NewInvoices>();
else
    services.AddScoped<IInvoices, OldInvoices>();   // the way back is one setting`,
      but: `When the part needs its own releases, its own power or a different technology, or when the old program can hardly be changed at all. Then the switch moves in front of the program, and that is the Strangler Fig. The version inside the program is known as <em>Branch by Abstraction</em>.`,
      butTitle: 'When you need the real one'
    }
  };
})();
