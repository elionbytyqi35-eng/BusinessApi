using System.ComponentModel.DataAnnotations;

namespace BusinessApi.Api.DTOs;

public class UpdateCustomerDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = "";

    [Required]
    [EmailAddress]
    public string Email { get; set; } = "";
}
