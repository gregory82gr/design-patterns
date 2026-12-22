/* "Which pattern fits?" for Architectural and Microservices. Every section has three rounds, from one clear clue
   to a choice between neighbors, and the scenarios of a round go from easier to harder.
   A scenario: { q, hint, answer: page id, why, not: { page id: why it doesn't fit here } }.
   Every pattern of the section must be the answer at least once (checked by tools/check-site.mjs).
   Don't put two patterns that would both be right in the same scenario (e.g. Clean and Hexagonal). */
window.DPS = window.DPS || {};

DPS.challenges.architectural.rounds = [
  [
    {
      q: 'A web shop answers every request with an HTML page. You want one part to receive the request, one to hold the data and the rules, and one to produce the HTML.',
      hint: 'Count the parts: there are three, and one of them handles the request.',
      answer: 'mvc', why: 'The controller receives the request, the model holds the data and the rules, and the view produces the HTML.',
      not: { mvvm: 'MVVM needs a screen that stays open and is bound to its data. Here the server sends a finished page.', 'event-sourcing': 'Event Sourcing is about how data is stored, not about how a page is produced.' }
    },
    {
      q: 'In a .NET MAUI order form, the total must update as the customer changes the quantity, and the Order button must turn on and off by itself. The framework supports data binding.',
      hint: 'Which pattern relies on data binding?',
      answer: 'mvvm', why: 'The view model exposes the total and the command, and data binding keeps the screen in step with them.',
      not: { mvc: 'MVC is built around a request and a response. This screen stays open and changes while the customer types.', repository: 'A repository loads and saves data. It has nothing to do with updating a screen.' }
    },
    {
      q: 'A new team wants a simple structure that everybody knows: screens at the top, business logic in the middle, database code at the bottom.',
      hint: 'Picture the parts stacked on top of each other.',
      answer: 'layered', why: 'Each layer has one kind of work and uses only the layer below it.',
      not: { mvvm: 'MVVM organizes one screen. The team is asking about the whole application.', cqrs: 'CQRS separates reading from writing. The team wants to separate screens, logic and data.' }
    },
    {
      q: 'A team opens five folders to change one small feature. They want all the code of a feature, from the endpoint to the query, in one place.',
      hint: 'They want to cut the code by feature, not by technical kind.',
      answer: 'vertical-slice', why: 'Each request becomes one slice that holds everything it needs, so a change stays in one place.',
      not: { layered: 'Layers are what spread the feature over so many folders in the first place.', mvp: 'MVP separates a screen from its logic. It doesn\u2019t gather the code of a feature.' }
    },
    {
      q: 'The page that lists orders needs simple, flat data, and it needs it fast. Placing an order needs strict rules. One set of classes tries to do both and does neither well.',
      hint: 'One side only reads. The other side changes things.',
      answer: 'cqrs', why: 'The write side gets a model that guards the rules, and the read side gets one shaped for the page.',
      not: { mvvm: 'MVVM separates a screen from its state. The trouble here is one model used for both reading and writing.', layered: 'With layers alone, both jobs would still share the same classes in the middle.' }
    },
    {
      q: 'A bank must show every deposit and withdrawal, and what the balance was on any day in the past. Storing only today\u2019s balance is not enough.',
      hint: 'What would you have to store to work out any past balance?',
      answer: 'event-sourcing', why: 'Every change is stored as an event, and any balance, today\u2019s or an older one, is calculated from the events.',
      not: { layered: 'Layers tell you where code goes. They don\u2019t keep the past.', mvc: 'MVC can show the history on a page, but first something has to store it.' }
    },
    {
      q: 'Business code is full of SQL. It should ask for an order as if all the orders were in a list in memory, and save its changes together at the end.',
      hint: 'You want something that looks like a collection.',
      answer: 'repository', why: 'The repository looks like a collection of orders, and the unit of work saves all the changes together.',
      not: { mvp: 'MVP takes logic out of screens. The SQL here is in business code.', 'vertical-slice': 'A slice decides which file the SQL lives in. The business code would still see it.' }
    }
  ],
  [
    {
      q: 'A WinForms screen has all its checks inside button click handlers. You want to test them without opening a window. Data binding in WinForms is too basic to carry the screen.',
      hint: 'Imagine replacing the real window with a fake one in the test.',
      answer: 'mvp', why: 'The checks move to a presenter that knows the window only through an interface, so a test can pass in a fake window.',
      not: { mvvm: 'This is the closest neighbor, but it depends on strong data binding, which this screen doesn\u2019t have.', mvc: 'MVC fits a web app, where each request gets a response. This is a desktop window.', repository: 'A repository would hide the database. The checks would still be inside the click handlers.' }
    },
    {
      q: 'A XAML app shows the same order screen in one layout for phones and another for desktops. Nobody wants to write code that copies each value to each layout.',
      hint: 'Who does the copying, if not you?',
      answer: 'mvvm', why: 'Both layouts bind to the same view model, and the framework copies the values.',
      not: { mvp: 'A presenter could serve both layouts, but it would have to push every value to them by hand.', mvc: 'MVC doesn\u2019t keep an open screen in step with its data.', clean: 'Clean Architecture protects business rules from technology. It says little about how a screen gets its values.' }
    },
    {
      q: 'A flight has 180 seats. The website checks this before it adds a booking. The import job adds bookings straight to the list, and nobody noticed until flight 204 was overbooked.',
      hint: 'Every caller has to remember the rule. Who could remember it for all of them?',
      answer: 'aggregates', why: 'If bookings can be added only through the flight, the flight checks the rule every time, whoever is calling.',
      not: { repository: 'A repository loads and saves the flight. It doesn\u2019t check the rules of the flight.', layered: 'Even in the right layer, the rule can be skipped as long as the list is open to everyone.', cqrs: 'CQRS would separate reads from writes, but two different writers would still need one guard.' }
    },
    {
      q: 'The same room booking is started from a website, from a Slack command and from a nightly job. Each should plug into the same core, and the calendar and the email system should be easy to swap too.',
      hint: 'Look for the word that means \u201Ca place to plug something in\u201D.',
      answer: 'hexagonal', why: 'The core offers ports, and each channel or outside system gets its own adapter.',
      not: { mvc: 'MVC would serve the website well, but not the Slack command or the nightly job.', layered: 'With layers, the website is \u201Cthe top\u201D and the core depends on the data layer below. Neither end is easy to swap.', cqrs: 'CQRS separates reads from writes. Here the question is who calls the core, and what the core calls.' }
    },
    {
      q: 'Placing an order adds the order and lowers the stock, in the same database. If saving the stock fails, the order must not be saved either.',
      hint: 'You need one \u201Csave\u201D for two changes.',
      answer: 'repository', why: 'The unit of work collects both changes and saves them in one transaction: all or nothing.',
      not: { 'event-sourcing': 'It changes how data is stored, which is a big step. One transaction is all you need.', cqrs: 'Both changes are on the write side, so separating the reads doesn\u2019t help.', 'vertical-slice': 'A slice keeps the code together. It doesn\u2019t make two saves succeed or fail together.' }
    },
    {
      q: 'The table of parcels holds only the latest status. Support is often asked how a parcel ended up in the wrong city. The company wants the recorded steps to be the real data, and the status to be worked out from them.',
      hint: 'What is the source of truth: the status, or the steps?',
      answer: 'event-sourcing', why: 'The events are the source of truth, and the current status is calculated by replaying them.',
      not: { cqrs: 'The two are often used together, but CQRS alone can still store only the latest status.', repository: 'A repository hides how a parcel is stored. It doesn\u2019t bring back steps that were never stored.', aggregates: 'An aggregate guards the rules when a parcel changes. It doesn\u2019t keep the history by itself.' }
    },
    {
      q: 'The pricing rules of an insurance company should last for fifteen years. Today the project that holds them can\u2019t even compile without the database library.',
      hint: 'Look at which project references which.',
      answer: 'clean', why: 'The rules go to the center and reference nothing. The database project references them, not the other way around.',
      not: { layered: 'In classic layers the business layer depends on the data layer, which is the problem here.', repository: 'Repositories help, but alone they don\u2019t say which project may reference which.', 'vertical-slice': 'It groups code by feature. The rules could still depend on the database library.' }
    }
  ],
  [
    {
      q: 'Two developers build an internal tool with ten plain forms. Each form saves some fields and shows the same fields again. There are hardly any rules, and the database will stay. What is enough?',
      hint: 'The best answer can be the simplest one.',
      answer: 'layered', why: 'It is simple, everyone knows it, and it fits an app that mostly saves and shows data.',
      not: { clean: 'It protects complex rules, and there are hardly any here. The extra projects and interfaces would be work without a benefit.', cqrs: 'Reads and writes have the same shape here, so two models would be twice the work.', 'event-sourcing': 'Nobody asked for history, and this is the most demanding pattern of the section.' }
    },
    {
      q: 'A public news site builds each page on the server and sends it. A developer who comes from desktop apps suggests binding every page to live state. What fits better?',
      hint: 'After the page is sent, does the server still have a screen to update?',
      answer: 'mvc', why: 'A request comes in, a page goes out. MVC follows exactly that cycle.',
      not: { mvvm: 'This is the developer\u2019s suggestion. It works well when a screen stays open and bound, but here the page is finished once it is sent.', mvp: 'It suits desktop screens without good binding. On the server it adds an interface for every page.', cqrs: 'It could speed up the reads one day, but it doesn\u2019t say how a request becomes a page.' }
    },
    {
      q: 'A product page is opened thousands of times a minute and joins eight tables. Products change rarely, but under strict rules. Nobody needs to know what a product looked like last year.',
      hint: 'The last sentence rules out one tempting answer.',
      answer: 'cqrs', why: 'A read model shaped for the page makes it fast, and the write side keeps its rules.',
      not: { 'event-sourcing': 'It often appears next to CQRS, but its strength is history, and nobody needs history here.', repository: 'It would give the eight joins a nicer name, but the page would still run them.', aggregates: 'An aggregate is right for the strict rules when a product changes. It does nothing for a slow page.' }
    },
    {
      q: 'An API has 120 different requests that share little logic. Most changes concern one request, yet they all go through a 4,000-line OrderService, and each change may break another request.',
      hint: 'The requests have little in common, so why do they share a class?',
      answer: 'vertical-slice', why: 'Each request gets its own handler, so changing one can\u2019t easily break another.',
      not: { layered: 'The large shared service is a typical result of layers. More of the same won\u2019t help.', clean: 'It would point the dependencies inward, but one big service could still serve all 120 requests.', repository: 'It would move the queries out. The large class and its shared risk would stay.' }
    },
    {
      q: 'An app with a REST API works well. Now a partner will send the same requests through a message queue, and the tests should drive the app directly. The rules must not know which of the three is calling.',
      hint: 'Three callers, one core.',
      answer: 'hexagonal', why: 'The API, the queue and the tests become three adapters for the same port.',
      not: { mvc: 'Controllers handle web requests. A message from a queue never reaches them.', 'vertical-slice': 'A slice usually includes its web endpoint, so on its own it doesn\u2019t separate the rules from the caller.', repository: 'It stands between the core and the database. The change is on the other side, where the calls come in.' }
    },
    {
      q: 'Some code loads a single order line with OrderLineRepository, changes its quantity and saves it. The credit limit of the order is never checked. What is missing?',
      hint: 'Which object knows the total of the order?',
      answer: 'aggregates', why: 'The order is the root: lines change only through it, so it can check the limit. The order is loaded and saved as a whole.',
      not: { repository: 'There is a repository already, and it opens the back door. There should be one for the whole order, not one for its lines.', 'event-sourcing': 'It would record the wrong change very accurately, but not prevent it.', 'vertical-slice': 'The code could be in a perfect slice and still skip the check.' }
    },
    {
      q: 'The project with the business rules references nothing. Now one of its use cases must charge a card, and a colleague wants to add the payment library to it. Which architecture shows a better way?',
      hint: 'The center can say what it needs without knowing who provides it.',
      answer: 'clean', why: 'The center declares an interface such as IPaymentGateway, and an outer project implements it with the library. The dependency still points inward.',
      not: { layered: 'In classic layers, a layer may use the one below it directly. That is what your colleague suggests.', repository: 'It uses the same trick, an interface in the center, but only for loading and saving data.', mvc: 'It separates the page from the rules. It doesn\u2019t say how the rules reach a payment provider.' }
    }
  ]
];

DPS.challenges.microservices.rounds = [
  [
    {
      q: 'A phone app talks to nine services and has to know the address of each one. The team wants the app to know a single address.',
      hint: 'Think of the front door of a building.',
      answer: 'api-gateway', why: 'The gateway is the one address the app knows, and it passes each request to the right service.',
      not: { bulkhead: 'A bulkhead limits how much one part can use. It doesn\u2019t give clients one address.', outbox: 'The outbox is about publishing messages safely. The phone app makes ordinary requests.' }
    },
    {
      q: 'A product page asks another service for recommendations. Sometimes the answer never comes and the page hangs. After one second it should appear without them.',
      hint: 'How long is the page willing to wait?',
      answer: 'timeout', why: 'The timeout stops the wait after one second, and the fallback is to show the page without recommendations.',
      not: { inbox: 'An inbox recognizes repeated messages. Here nothing arrives at all.', 'strangler-fig': 'It replaces an old system step by step. This page only needs to stop waiting.' }
    },
    {
      q: 'A service restarts in about two seconds. A call that fails at that moment would succeed a little later.',
      hint: 'What would you do if a phone line was busy for a moment?',
      answer: 'retry', why: 'The failure is short, so waiting a little and calling again is enough.',
      not: { 'saga-choreography': 'A saga coordinates several services in one process. This is a single call.', 'api-gateway': 'A gateway would pass the call on, and it would still fail during the restart.' }
    },
    {
      q: 'The same product descriptions are read from the database thousands of times a minute, and they change about once a week.',
      hint: 'Do you need to ask the database every time?',
      answer: 'cache-aside', why: 'After the first read the description stays in the cache, and the database gets a rest.',
      not: { bulkhead: 'It would limit the number of readers. You want to serve them all, only faster.', outbox: 'The outbox publishes changes. The load here comes from reading.' }
    },
    {
      q: 'The broker delivered the same PaymentReceived message twice, and the customer got two parcels.',
      hint: 'The second time, the service should be able to say \u201CI have already done this\u201D.',
      answer: 'inbox', why: 'The service remembers which messages it has processed and ignores the second copy.',
      not: { retry: 'A retry does something again. Here something was done once too often.', sidecar: 'A sidecar adds supporting features beside a service. It doesn\u2019t know which payments were handled.' }
    },
    {
      q: 'One order message has a date that can\u2019t be read. The service fails on it again and again, and all the other messages wait behind it.',
      hint: 'Put it aside so the others can pass.',
      answer: 'dead-letter', why: 'The broken message moves to its own queue, where someone can look at it, and the others continue.',
      not: { 'cache-aside': 'A cache speeds up reads. It can\u2019t help with a message that can\u2019t be processed.', timeout: 'The service isn\u2019t waiting for an answer. It fails quickly, every time.' }
    },
    {
      q: 'A fifteen-year-old shop system must be replaced, but the shop can\u2019t close for even a day. The features will move to the new system one at a time.',
      hint: 'It is named after a plant that slowly grows around a tree.',
      answer: 'strangler-fig', why: 'A fa\u00E7ade sends each feature to the old or the new system, until nothing is left in the old one.',
      not: { 'dead-letter': 'It keeps messages that failed. It doesn\u2019t help you replace a system.', 'circuit-breaker': 'It protects you from a service that fails. The old shop works, it is just old.' }
    }
  ],
  [
    {
      q: 'The home screen of a phone app needs data from five services. On a slow mobile network, five calls take too long. The team wants one small response made for this screen.',
      hint: 'The five calls can be made somewhere with a faster network.',
      answer: 'api-gateway', why: 'The gateway, or a backend made for this app (BFF), makes the five calls inside the data center and returns one response.',
      not: { 'cache-aside': 'It could make each of the five answers faster, but the phone would still make five calls.', sidecar: 'A sidecar sits beside one service. It doesn\u2019t combine the answers of five.', bulkhead: 'It keeps services from taking each other\u2019s resources. The number of calls stays the same.' }
    },
    {
      q: 'Services written in C#, Java and Python all need the same encryption and the same metrics. Nobody wants to write and update that code three times.',
      hint: 'The helper doesn\u2019t have to be in the same language if it isn\u2019t in the same process.',
      answer: 'sidecar', why: 'The features run in a helper process beside each service, whatever language the service is written in.',
      not: { 'api-gateway': 'A gateway sees the traffic that comes from outside. The services also need this when they call each other.', bulkhead: 'It divides resources inside a service. It doesn\u2019t share features between services.', 'strangler-fig': 'It is for replacing a system. These three services are staying.' }
    },
    {
      q: 'A payment provider calls your service when money arrives. If your reply is slow, it calls again with the same payment number, and the customer\u2019s balance goes up twice.',
      hint: 'You can\u2019t stop the second call, but you can recognize it.',
      answer: 'inbox', why: 'You store the payment number together with the new balance. When the number comes again, you skip it.',
      not: { outbox: 'It is the other half of the pair: it makes sure your own messages get out. Here the trouble is what comes in.', 'dead-letter': 'It keeps messages that can\u2019t be processed. This one was processed fine, twice.', 'cache-aside': 'A cached value may be old or missing. A balance needs a record you can rely on.' }
    },
    {
      q: 'The shipping service has been down for ten minutes. Every checkout still calls it, waits two seconds and then fails. The constant calls also make it harder for the service to come back.',
      hint: 'You already know what the next call will do.',
      answer: 'circuit-breaker', why: 'After enough failures the breaker opens: calls fail at once, the service can recover, and a test call shows when it is back.',
      not: { retry: 'Retries are for short failures. After ten minutes they only add more calls.', timeout: 'There is one already: the two seconds. It limits each wait, but it doesn\u2019t stop the calls.', bulkhead: 'It would limit how many checkouts wait at the same time, but each would still call a service that is down.' }
    },
    {
      q: 'Slow reports use up all the connections of an API. Payments work fine on their own, but they can\u2019t get a connection.',
      hint: 'Think of a ship with separate compartments.',
      answer: 'bulkhead', why: 'Reports get their own limited share of connections, so there are always some left for payments.',
      not: { 'circuit-breaker': 'It reacts to calls that fail. The reports succeed, they are only slow.', timeout: 'It would end the slowest reports, but enough reports at once could still take every connection.', retry: 'Trying again would ask for even more connections.' }
    },
    {
      q: 'The Orders service saves an order and then publishes OrderPlaced. Last night it crashed between the two steps. The order exists, but no other service has heard of it.',
      hint: 'What if saving the order also saved the message?',
      answer: 'outbox', why: 'The order and the message are saved in one transaction, and the message is published from there, even after a crash.',
      not: { retry: 'A retry lives in memory. After the crash, nothing remembers that there was something to send.', inbox: 'An inbox helps the receiver with repeated messages. This message was never sent.', 'saga-choreography': 'A saga built on events would need this message too, so it would stop at the same place.' }
    },
    {
      q: 'Booking a trip uses a flight, a hotel and a car service, each with its own database. If there is no car, the flight and the hotel must be canceled. Support must be able to see which step each booking has reached.',
      hint: 'The last sentence asks for one place that knows everything.',
      answer: 'saga-orchestration', why: 'The orchestrator runs the steps, undoes them when one fails, and always knows how far each booking is.',
      not: { 'saga-choreography': 'It could also cancel the earlier steps, but no single place would know how far a booking is.', outbox: 'It delivers messages safely. It doesn\u2019t decide what to cancel.', retry: 'If there is no car, asking again won\u2019t produce one.' }
    }
  ],
  [
    {
      q: 'A cloud database rejects about one read in five hundred, for a fraction of a second. All the others are fast and correct. What is enough?',
      hint: 'Is the database down, or did it just blink?',
      answer: 'retry', why: 'The failure is rare and short, and a read is safe to repeat. A second try will nearly always work.',
      not: { 'circuit-breaker': 'It is for a service that keeps failing. With one failure in five hundred it would stay closed and do nothing.', timeout: 'The rejection comes back at once, so there is no long wait to cut short.', 'dead-letter': 'It is for messages that keep failing. This is a direct read, and the next one works.' }
    },
    {
      q: 'An invoice message has no tax number. The service has tried it five times, waiting longer each time. The other messages must go on, and an accountant should be able to fix this one later.',
      hint: 'Will a sixth try find the tax number?',
      answer: 'dead-letter', why: 'Trying again can\u2019t repair the data. The message is parked safely until someone fixes it and sends it back.',
      not: { retry: 'It was right for the first tries, in case the failure was short. Now we know it isn\u2019t.', inbox: 'It skips messages that were already processed. This one never was, and skipping it would lose an invoice.', 'circuit-breaker': 'It would stop all the messages because of one. The others are fine.' }
    },
    {
      q: 'A team added retries to a call that has no time limit. When the other service hangs, no call ever fails, so no retry ever starts, and the waiting requests pile up. What should they add first?',
      hint: 'Something has to turn \u201Cstill waiting\u201D into \u201Cfailed\u201D.',
      answer: 'timeout', why: 'A timeout turns an endless wait into a failure. Only then can retries, or a circuit breaker, do their work.',
      not: { 'circuit-breaker': 'It is a good next step, but it counts failures, and a call that never ends doesn\u2019t count as one.', bulkhead: 'It would limit how many requests hang, but each of them would still wait forever.', 'cache-aside': 'It could avoid some of the calls. The ones that remain would still hang.' }
    },
    {
      q: 'Requests for /invoices go to a new service and all the others to the old system. If something goes wrong, the route is switched back. More routes will follow, until the old system can be turned off.',
      hint: 'Look at the goal, not only at the tool that sends the requests.',
      answer: 'strangler-fig', why: 'The old system is replaced route by route, with a way back at every step.',
      not: { 'api-gateway': 'A gateway can do the routing here, so you are close. But it is only the tool: the plan is to replace the old system.', sidecar: 'It would add features beside the old system and keep it. The plan is to turn it off.', 'saga-orchestration': 'It runs the steps of one business process, such as an order. This is a migration that takes months.' }
    },
    {
      q: 'A supplier\u2019s price service takes ten seconds to answer, but it always answers correctly, and the timeout is fifteen. At busy hours these calls hold every thread, and even the search page, which doesn\u2019t need prices, stops.',
      hint: 'Nothing fails and nothing times out. What is being shared?',
      answer: 'bulkhead', why: 'With a limit on the threads that price calls can hold, the search page always has some left.',
      not: { 'circuit-breaker': 'A breaker that counts failures stays closed, because no call fails.', retry: 'No call fails, so there is nothing to retry.', 'api-gateway': 'It would change who receives the requests. The price calls would still hold every thread.' }
    },
    {
      q: 'To avoid losing messages, a developer suggests publishing OrderPlaced first and saving the order after. Then one save fails, and the warehouse packs an order that doesn\u2019t exist. What solves it in both directions?',
      hint: 'Whichever goes first, the second can fail. Can they become one step?',
      answer: 'outbox', why: 'The order and the message are saved in one transaction, so there is never one without the other.',
      not: { inbox: 'The warehouse got the message once. The trouble is that it wasn\u2019t true.', 'saga-orchestration': 'It could cancel the packing afterwards, but it is a lot of machinery for one save and one message.', 'dead-letter': 'It catches messages that can\u2019t be processed. This one was processed without any error.' }
    },
    {
      q: 'An order needs three steps: place it, reserve the stock, take the payment. If the payment fails, the stock is released. The flow is short and stable, and the teams don\u2019t want a central component.',
      hint: 'Two answers can do this. The last sentence decides.',
      answer: 'saga-choreography', why: 'Each service reacts to the event before it, and PaymentFailed tells Stock to release the items. For three steps, that is easy to follow.',
      not: { 'saga-orchestration': 'It would work, and with more steps it would be the better choice. But it is the central component that the teams don\u2019t want.', outbox: 'Each service will probably use one to publish its events, but it doesn\u2019t say who does what next.', inbox: 'It helps each service ignore repeated events. It doesn\u2019t connect the three steps.' }
    }
  ]
];
