namespace BusinessApi.Api.Models;

public class Invoice
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public decimal Amount { get; set; }

    public Customer? Customer { get; set; }
}
