using System.ComponentModel;
using Microsoft.Extensions.AI;

namespace Lumen;

/// <summary>
/// The only things the agent can do. Each tool checks permissions and business rules in code,
/// because the model can be wrong, and the text it reads can be written by an attacker.
/// </summary>
public sealed class SupportTools(IOrderStore store, ICurrentCustomer customer, PolicyIndex policies, TimeProvider clock)
{
    public static readonly TimeSpan WarrantyPeriod = TimeSpan.FromDays(2 * 365);

    [Description("Looks up one of the signed-in customer's orders.")]
    public string GetOrder([Description("The order number, like 1042.")] int orderId) =>
        Mine(orderId) is { } o
            ? $"Order {o.Id}: {o.Product}, {o.Total} euros, delivered {o.Delivered:yyyy-MM-dd}."
            : NotFound(orderId);

    [Description("Says whether an order is still under warranty.")]
    public string CheckWarranty(int orderId) =>
        Mine(orderId) is { } o
            ? UnderWarranty(o) ? $"Order {o.Id} is under warranty until {WarrantyEnd(o):yyyy-MM-dd}." : $"Order {o.Id}'s warranty ended on {WarrantyEnd(o):yyyy-MM-dd}."
            : NotFound(orderId);

    [Description("Sends a free replacement for a faulty product. Only for orders under warranty.")]
    public string CreateReplacement(int orderId, [Description("What is wrong with the product.")] string reason)
    {
        if (Mine(orderId) is not { } o) return NotFound(orderId);
        if (!UnderWarranty(o)) return $"Not allowed: order {o.Id} is out of warranty.";   // the rule lives here, not in the prompt
        int newId = store.CreateReplacement(o.Id);
        return $"Replacement order {newId} created for order {o.Id}.";
    }

    [Description("Refunds an order in full. A colleague must approve every refund.")]
    public string RefundOrder(int orderId)
    {
        if (Mine(orderId) is not { } o) return NotFound(orderId);
        store.Refund(o.Id);
        return $"Order {o.Id} refunded: {o.Total} euros.";
    }

    [Description("Searches the shop's policies (returns, warranty, shipping, payments).")]
    public async Task<string> SearchPolicies(string query)
    {
        var hits = await policies.SearchAsync(query);
        return hits.Count == 0 ? "No policy found." : Prompts.Sources(hits);
    }

    /// <summary>The tool list the model sees. Note what is missing: there is no tool to delete anything.</summary>
    public IList<AITool> All() =>
    [
        AIFunctionFactory.Create(GetOrder),
        AIFunctionFactory.Create(CheckWarranty),
        AIFunctionFactory.Create(CreateReplacement),
        new ApprovalRequiredAIFunction(AIFunctionFactory.Create(RefundOrder)),   // money: a person says yes first
        AIFunctionFactory.Create(SearchPolicies),
    ];

    /// <summary>Another customer's order looks exactly like a missing one: no data leaks.</summary>
    private Order? Mine(int id) => store.Find(id) is { } o && o.CustomerId == customer.Id ? o : null;

    private static string NotFound(int id) => $"Order {id} not found.";
    private DateTimeOffset WarrantyEnd(Order o) => new DateTimeOffset(o.Delivered.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero) + WarrantyPeriod;
    private bool UnderWarranty(Order o) => clock.GetUtcNow() <= WarrantyEnd(o);
}
