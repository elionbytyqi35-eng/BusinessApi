using BusinessApi.Api.DTOs;
using BusinessApi.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace BusinessApi.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class CustomersController : ControllerBase
{
    private readonly CustomerService _customers;
    private readonly InvoiceService _invoices;

    public CustomersController(CustomerService customers, InvoiceService invoices)
    {
        _customers = customers;
        _invoices = invoices;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CustomerDto>>> GetCustomers()
    {
        return Ok(await _customers.GetAll());
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CustomerDto>> GetCustomer(int id)
    {
        var customer = await _customers.GetById(id);
        return customer is null ? NotFound() : Ok(customer);
    }

    [HttpGet("{id:int}/invoices")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetCustomerInvoices(int id)
    {
        if (!await _customers.Exists(id))
            return NotFound();

        return Ok(await _invoices.GetAll(customerId: id));
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CustomerDto>> CreateCustomer(CreateCustomerDto dto)
    {
        var customer = await _customers.Create(dto);
        return CreatedAtAction(nameof(GetCustomer), new { id = customer.Id }, customer);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateCustomer(int id, UpdateCustomerDto dto)
    {
        return await _customers.Update(id, dto) ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> DeleteCustomer(int id)
    {
        return await _customers.Delete(id) switch
        {
            DeleteCustomerResult.Deleted => NoContent(),
            DeleteCustomerResult.HasInvoices => Problem(
                title: "Customer has invoices",
                detail: "Delete the customer's invoices before deleting the customer.",
                statusCode: StatusCodes.Status409Conflict),
            _ => NotFound()
        };
    }
}
