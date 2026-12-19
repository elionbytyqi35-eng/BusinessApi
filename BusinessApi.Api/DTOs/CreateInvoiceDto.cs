using System.ComponentModel.DataAnnotations;

namespace BusinessApi.Api.DTOs;

public class CreateInvoiceDto
{
    [Range(1, int.MaxValue)]
    public int CustomerId { get; set; }

    [Range(typeof(decimal), "0.01", "9999999999999999.99", ParseLimitsInInvariantCulture = true, ConvertValueInInvariantCulture = true)]
    public decimal Amount { get; set; }
}
