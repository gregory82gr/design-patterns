DPS.patterns.adapter.without = {
  title: 'Without the pattern',
  intro: `<p>Without an adapter, the checkout talks to each provider directly. Every provider\u2019s conventions (cents, ISO codes, string responses, numeric error codes) appear inside business code, and they appear again wherever a payment, a refund or a status check happens. Your domain slowly starts speaking the vendor\u2019s language.</p>`,
  naive: {
    label: 'Checkout calls the SDKs directly',
    code: `
public sealed class CheckoutService(AcmePayClient acme, LegacyBankService bank, IConfiguration cfg) // @class
{
    public PaymentResult Pay(Order o, string token) // @pay
    {
        if (cfg["Provider"] == "acme") // @switch
        {
            int cents = (int)Math.Round(o.Total.Amount * 100); // @acme
            string raw = acme.MakePayment(cents, o.Total.Currency, token); // @acme
            return raw.StartsWith("OK") ? Ok(raw.Split('|')[1]) : Fail(raw); // "ERR|51" leaks up // @acme-err
        }
        var res = bank.Debit(new DebitRequest { Amt = (double)o.Total.Amount, Cur = 978, Card = token }); // @bank
        return res.ReturnCode == 0 ? Ok(res.Reference) : Fail(res.ReturnCode.ToString()); // @bank-err
    }
}

public sealed class RefundService(AcmePayClient acme, LegacyBankService bank, IConfiguration cfg) // @refund
{
    // the same if/else, the same cents and ISO conversions, copied // @refund
}`,
    uml: { width: 620, height: 240, nodes: [
      { id: 'checkout', x: 20, y: 20, w: 190, title: 'CheckoutService' },
      { id: 'refund', x: 20, y: 140, w: 190, title: 'RefundService' },
      { id: 'acme', x: 380, y: 20, w: 200, stereo: 'SDK', title: 'AcmePayClient' },
      { id: 'bank', x: 380, y: 100, w: 200, stereo: 'legacy', title: 'LegacyBankService' },
      { id: 'zeta', x: 380, y: 180, w: 200, opt: true, stereo: 'new SDK', title: 'ZetaPayClient' }
    ], edges: [
      { id: 'e1', from: 'checkout', to: 'acme', type: 'dep' },
      { id: 'e2', from: 'checkout', to: 'bank', type: 'dep' },
      { id: 'e3', from: 'refund', to: 'acme', type: 'dep' },
      { id: 'e4', from: 'refund', to: 'bank', type: 'dep' },
      { id: 'e5', from: 'refund', to: 'zeta', type: 'dep' }
    ] }
  },
  pattern: {
    label: 'With Adapter',
    code: `
public interface IPaymentGateway // @target
{
    Task<PaymentResult> ChargeAsync(Money amount, string token); // @target
    Task<PaymentResult> RefundAsync(string transactionId, Money amount); // @target
}

public sealed class AcmePayAdapter(AcmePayClient c) : IPaymentGateway { /* cents, "OK|tx" */ } // @acme
public sealed class LegacyBankAdapter(LegacyBankService s) : IPaymentGateway { /* ISO, ReturnCode */ } // @bank

public sealed class CheckoutService(IPaymentGateway gateway) // @client
{
    public Task<PaymentResult> PayAsync(Order o, string token) => gateway.ChargeAsync(o.Total, token); // @client
}

public sealed class RefundService(IPaymentGateway gateway) { /* gateway.RefundAsync(...) */ } // @refund`,
    uml: { width: 620, height: 270, nodes: [
      { id: 'checkout', x: 20, y: 20, w: 180, title: 'CheckoutService' },
      { id: 'refund', x: 20, y: 100, w: 180, title: 'RefundService' },
      { id: 'target', x: 270, y: 20, w: 180, kind: 'interface', stereo: 'interface', title: 'IPaymentGateway' },
      { id: 'a1', x: 220, y: 140, w: 120, title: 'AcmeAdapter' },
      { id: 'a2', x: 350, y: 140, w: 120, title: 'BankAdapter' },
      { id: 'a3', x: 480, y: 140, w: 120, opt: true, title: 'ZetaAdapter' },
      { id: 'acme', x: 220, y: 220, w: 120, stereo: 'SDK', title: 'AcmePay' },
      { id: 'bank', x: 350, y: 220, w: 120, stereo: 'legacy', title: 'Bank' },
      { id: 'zeta', x: 480, y: 220, w: 120, opt: true, stereo: 'SDK', title: 'ZetaPay' }
    ], edges: [
      { id: 'e1', from: 'checkout', to: 'target', type: 'aggregate' },
      { id: 'e2', from: 'refund', to: 'target', type: 'aggregate' },
      { id: 'r1', from: 'a1', to: 'target', type: 'realize', via: [[280, 110], [360, 110]] },
      { id: 'r2', from: 'a2', to: 'target', type: 'realize', via: [[410, 110], [360, 110]] },
      { id: 'r3', from: 'a3', to: 'target', type: 'realize', via: [[540, 110], [360, 110]] },
      { id: 'w1', from: 'a1', to: 'acme', type: 'assoc' },
      { id: 'w2', from: 'a2', to: 'bank', type: 'assoc' },
      { id: 'w3', from: 'a3', to: 'zeta', type: 'assoc' }
    ] }
  },
  scenarios: [
    {
      label: 'Add a third provider (ZetaPay)',
      text: 'ZetaPay offers lower fees. Its SDK takes amounts as strings ("49.90") and throws ZetaException on failure.',
      naive: { lines: ['class', 'switch', 'refund'], nodes: ['checkout', 'refund'], show: ['zeta'], verdict: 'err', result: 'Every service that touches payments gets a new branch, a new constructor parameter and ZetaPay\u2019s string-and-exception conventions.', metrics: { 'classes edited': 2, 'vendor types in business code': 3 } },
      pattern: { lines: [], nodes: ['a3', 'zeta'], show: ['a3', 'zeta'], verdict: 'ok', result: 'One new adapter. Checkout and refunds are unchanged.', added: `public sealed class ZetaPayAdapter(ZetaPayClient z) : IPaymentGateway
{
    public async Task<PaymentResult> ChargeAsync(Money m, string token)
    {
        try { return new(true, await z.PayAsync(m.Amount.ToString("0.00", CultureInfo.InvariantCulture), token), null); }
        catch (ZetaException ex) { return new(false, null, ex.Reason); }
    }
    /* RefundAsync ... */
}`, metrics: { 'classes edited': 0, 'vendor types in business code': 0 } }
    },
    {
      label: 'AcmePay changes its error format',
      text: 'AcmePay v3 returns JSON instead of "ERR|51".',
      naive: { lines: ['acme', 'acme-err', 'refund'], nodes: ['checkout', 'refund', 'acme'], verdict: 'err', result: 'The parsing is spread over checkout and refunds, so both break, and the UI that displayed "ERR|51" breaks too.', metrics: { 'places to fix': '3+' } },
      pattern: { lines: ['acme'], nodes: ['a1', 'acme'], verdict: 'ok', result: 'Only <code>AcmePayAdapter</code> changes. The rest of the system still receives the same <code>PaymentResult</code>.', metrics: { 'places to fix': 1 } }
    },
    {
      label: 'Unit-test checkout',
      text: 'Test that a declined payment cancels the order, without calling any real provider.',
      naive: { lines: ['class'], nodes: ['checkout', 'acme', 'bank'], verdict: 'err', result: 'Checkout needs real SDK objects (often sealed, with network calls). Faking them means faking vendor formats.', metrics: { 'fake needed': 'vendor SDKs' } },
      pattern: { lines: ['target', 'client'], nodes: ['target'], verdict: 'ok', result: 'Pass a fake <code>IPaymentGateway</code> that returns <code>new PaymentResult(false, null, "Declined")</code>.', metrics: { 'fake needed': '1 small interface' } }
    }
  ],
  smells: [
    ['Foreign model leakage', 'Vendor units, codes and string formats appear in domain classes.'],
    ['Repeated conversions', 'Cents and ISO conversions are copied wherever a provider is called.'],
    ['Provider switch', 'An if/else on configuration decides the provider in business code.']
  ],
  solid: [
    ['dip', 'restored', 'Checkout depends on <code>IPaymentGateway</code>, which you own, not on vendor SDKs.'],
    ['srp', 'restored', 'Each adapter has one reason to change: its provider\u2019s API.'],
    ['ocp', 'restored', 'New providers are new adapters.'],
    ['lsp', 'tension', 'All adapters must honor the same contract. If one provider cannot refund, a <code>RefundAsync</code> that throws breaks substitutability; model that capability explicitly.'],
    ['isp', 'supports', 'Keep the target interface shaped by what <em>your</em> code needs, not by everything the vendor offers.']
  ],
  takeaway: '<p>The adapter is the border post between your model and someone else\u2019s. Design the target interface from your needs, and let each adapter pay the translation cost for its own provider.</p>'
};
