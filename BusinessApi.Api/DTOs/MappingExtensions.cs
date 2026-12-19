using BusinessApi.Api.Models;

namespace BusinessApi.Api.DTOs;

public static class MappingExtensions
{
    public static CustomerDto ToDto(this Customer customer) => new()
    {
        Id = customer.Id,
        Name = customer.Name,
        Email = customer.Email
    };

    public static InvoiceDto ToDto(this Invoice invoice) => new()
    {
        Id = invoice.Id,
        CustomerId = invoice.CustomerId,
        Amount = invoice.Amount
    };
}
