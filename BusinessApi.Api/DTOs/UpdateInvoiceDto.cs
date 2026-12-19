using System.ComponentModel.DataAnnotations;

namespace BusinessApi.Api.DTOs;

public class UpdateInvoiceDto
{
    [Range(typeof(decimal), "0.01", "9999999999999999.99", ParseLimitsInInvariantCulture = true, ConvertValueInInvariantCulture = true)]
    public decimal Amount { get; set; }
}
