# Sprint 4: Two services, no lost messages

> Stock moves to an Inventory service. A transactional outbox, idempotent consumers, and orders that wait for an answer.

Difficulty 9/10 · 7–8 hours · Practices: outbox, inbox, saga-choreography, dead-letter

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/shop-4

## Ticket NW-150 — Inventory becomes its own service

_From: Marta, CTO_

The warehouse team will own stock from now on, in their own service with their own data. Ordering may not read or write stock directly. The two talk through the message broker, and only through it.

The broker is reliable in the way brokers are: it is sometimes down for maintenance, and after a failover it may deliver a message twice. Jonas has seen both in production this year.

What I need: no order is ever lost, stock is never taken twice, and an order that Inventory cannot serve is **rejected** with a reason, and the customer is told. The “thank you” email must wait until the stock is really reserved.

## Acceptance criteria

- [ ] Inventory is a separate project that references only the message contracts and the transport; Ordering does not reference Inventory.
- [ ] A new order is Pending; stock is unchanged until the messages are processed; then it is Confirmed and the customer gets the thank-you email.
- [ ] An order Inventory cannot serve becomes Rejected with the reason, and the customer gets a “sorry” email. A rejected order cannot be cancelled.
- [ ] When the broker is down, placing an order still succeeds; the message is sent once the broker is back.
- [ ] An order that fails validation writes no message.
- [ ] If every message is delivered twice, stock, emails and sales change exactly once.
- [ ] Cancelling before Inventory has seen the order takes no stock; a late confirmation does not bring a cancelled order back.

## Constraints

- No distributed transaction and no shared database. The only thing the two services share is the `Northwind.Contracts` project (message records) and the transport.

## How to work

```bash
cd starter
dotnet test Northwind.Tests   # regression suite: green now, must stay green
dotnet test Northwind.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
