# Sprint 5: A distributed checkout

> A Payments service, and a checkout saga that reserves, charges, confirms, and undoes what it must when a step fails or never answers.

Difficulty 10/10 · 8 hours · Practices: saga-orchestration, saga-choreography, timeout, state

Full sprint (diagnosis, design, hints, review): https://gregory82gr.github.io/design-patterns/#/labs/shop-5

## Ticket NW-171 — Card payments, and the money must add up

_From: Sofia, finance_

We are adding card payments through a payment provider, in a new Payments service. An order is confirmed only when the stock is reserved **and** the card is charged.

My rules, non-negotiable:

- No charge without reserved stock. No reserved stock without a charge, for longer than 15 minutes.

- If the card is declined, the stock goes back and the customer is told why.

- If the provider does not answer within 15 minutes, we give up and release the stock. If the money arrives after that, we refund it. Automatically.

- A cancelled paid order is refunded. A card is never charged twice for one order.

Marta adds: “With three services, the message ping-pong of sprint 4 is getting hard to follow. I want one place where I can read the checkout process.”

## Acceptance criteria

- [ ] Payments is a separate service that references only the contracts and the transport.
- [ ] An order is confirmed only after stock is reserved and the payment succeeds; the thank-you email follows confirmation.
- [ ] A declined card rejects the order with “Payment declined: reason” and releases the reserved stock; nothing is counted as a sale.
- [ ] An order without stock is never charged.
- [ ] The checkout state is persisted: a fresh unit of work sees the current step and the payment deadline.
- [ ] A payment that does not answer within 15 minutes rejects the order (“Payment timed out”) and releases the stock; money that arrives later is refunded.
- [ ] Cancelling a paid order refunds it; cancelling while the card is being charged refunds the charge when it arrives.
- [ ] Duplicated commands charge the card once.

## Constraints

- Orchestration, not choreography: one `CheckoutSaga` in Ordering sends commands (`ReserveStock`, `ChargePayment`, `ReleaseStock`, `RefundPayment`) and reacts to replies. Inventory and Payments know nothing about checkouts.

## How to work

```bash
cd starter
dotnet test Northwind.Tests   # regression suite: green now, must stay green
dotnet test Northwind.Spec    # this sprint's spec: red until you are done
```

`solution/` is the reference solution (and the next sprint's starter). Open it after you have tried.
