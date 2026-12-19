using BusinessApi.Api.Data;
using BusinessApi.Api.DTOs;
using BusinessApi.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace BusinessApi.Api.Services;

public class InvoiceService
{
    private readonly AppDbContext _db;

    public InvoiceService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<InvoiceDto>> GetAll(int? customerId = null)
    {
        var query = _db.Invoices.AsNoTracking();

        if (customerId is not null)
            query = query.Where(i => i.CustomerId == customerId);

        return await query
            .OrderBy(i => i.Id)
            .Select(i => new InvoiceDto { Id = i.Id, CustomerId = i.CustomerId, Amount = i.Amount })
            .ToListAsync();
    }

    public async Task<InvoiceDto?> GetById(int id)
    {
        var invoice = await _db.Invoices.AsNoTracking().FirstOrDefaultAsync(i => i.Id == id);
        return invoice?.ToDto();
    }

    /// <summary>Returns null if the referenced customer does not exist.</summary>
    public async Task<InvoiceDto?> Create(CreateInvoiceDto dto)
    {
        if (!await _db.Customers.AnyAsync(c => c.Id == dto.CustomerId))
            return null;

        var invoice = new Invoice
        {
            CustomerId = dto.CustomerId,
            Amount = dto.Amount
        };
        _db.Invoices.Add(invoice);
        await _db.SaveChangesAsync();
        return invoice.ToDto();
    }

    public async Task<bool> Update(int id, UpdateInvoiceDto dto)
    {
        var invoice = await _db.Invoices.FindAsync(id);
        if (invoice is null) return false;

        invoice.Amount = dto.Amount;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> Delete(int id)
    {
        var invoice = await _db.Invoices.FindAsync(id);
        if (invoice is null) return false;

        _db.Invoices.Remove(invoice);
        await _db.SaveChangesAsync();
        return true;
    }
}
