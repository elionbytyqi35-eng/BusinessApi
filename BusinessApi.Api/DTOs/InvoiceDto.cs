namespace BusinessApi.Api.DTOs;

public class InvoiceDto
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public decimal Amount { get; set; }
}
