using BusinessApi.Api.Data;
using BusinessApi.Api.DTOs;
using BusinessApi.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace BusinessApi.Api.Services;

public enum DeleteCustomerResult
{
    Deleted,
    NotFound,
    HasInvoices
}

public class CustomerService
{
    private readonly AppDbContext _db;

    public CustomerService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<CustomerDto>> GetAll()
    {
        return await _db.Customers
            .AsNoTracking()
            .OrderBy(c => c.Id)
            .Select(c => new CustomerDto { Id = c.Id, Name = c.Name, Email = c.Email })
            .ToListAsync();
    }

    public async Task<CustomerDto?> GetById(int id)
    {
        var customer = await _db.Customers.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);
        return customer?.ToDto();
    }

    public Task<bool> Exists(int id)
    {
        return _db.Customers.AnyAsync(c => c.Id == id);
    }

    public async Task<CustomerDto> Create(CreateCustomerDto dto)
    {
        var customer = new Customer
        {
            Name = dto.Name,
            Email = dto.Email
        };
        _db.Customers.Add(customer);
        await _db.SaveChangesAsync();
        return customer.ToDto();
    }

    public async Task<bool> Update(int id, UpdateCustomerDto dto)
    {
        var customer = await _db.Customers.FindAsync(id);
        if (customer is null) return false;

        customer.Name = dto.Name;
        customer.Email = dto.Email;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<DeleteCustomerResult> Delete(int id)
    {
        var customer = await _db.Customers.FindAsync(id);
        if (customer is null) return DeleteCustomerResult.NotFound;

        if (await _db.Invoices.AnyAsync(i => i.CustomerId == id))
            return DeleteCustomerResult.HasInvoices;

        _db.Customers.Remove(customer);
        await _db.SaveChangesAsync();
        return DeleteCustomerResult.Deleted;
    }
}
