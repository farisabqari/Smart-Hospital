using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class InvoiceService : IInvoiceService
{
    private readonly AppDbContext _context;
    private readonly IRepository<Invoice> _repo;
    private readonly IActivityLogService _log;

    public InvoiceService(AppDbContext context, IRepository<Invoice> repo, IActivityLogService log)
    {
        _context = context;
        _repo = repo;
        _log = log;
    }

    public async Task<List<InvoiceDto>> GetAllAsync()
    {
        var items = await _context.Invoices
            .Include(i => i.Patient)
            .Include(i => i.Appointment)
            .OrderByDescending(i => i.IssueDate)
            .ToListAsync();
        return items.Select(Map).ToList();
    }

    public async Task<InvoiceDto> GetByIdAsync(int id)
    {
        var item = await _context.Invoices
            .Include(i => i.Patient)
            .Include(i => i.Appointment)
            .FirstOrDefaultAsync(i => i.Id == id);
        return item == null ? throw new KeyNotFoundException("Invoice not found") : Map(item);
    }

    public async Task<List<InvoiceDto>> GetByPatientAsync(int patientId)
    {
        var items = await _context.Invoices
            .Include(i => i.Patient)
            .Include(i => i.Appointment)
            .Where(i => i.PatientId == patientId)
            .OrderByDescending(i => i.IssueDate)
            .ToListAsync();
        return items.Select(Map).ToList();
    }

    public async Task<InvoiceDto> CreateAsync(CreateInvoiceDto dto)
    {
        var count = await _repo.CountAsync() + 1;
        var item = new Invoice
        {
            InvoiceNumber = $"INV-{DateTime.UtcNow:yyyyMMdd}-{count:D4}",
            PatientId = dto.PatientId, AppointmentId = dto.AppointmentId,
            ConsultationFee = dto.ConsultationFee, TreatmentFee = dto.TreatmentFee,
            MedicineFee = dto.MedicineFee, AdditionalCharges = dto.AdditionalCharges,
            Notes = dto.Notes, IssueDate = DateTime.UtcNow, Status = "Pending"
        };
        await _repo.AddAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "Invoice", item.Id, $"Invoice {item.InvoiceNumber} created for patient #{dto.PatientId}");
        return await GetByIdAsync(item.Id);
    }

    public async Task<InvoiceDto> UpdateStatusAsync(int id, UpdateInvoiceStatusDto dto)
    {
        var item = await _repo.GetByIdAsync(id);
        if (item == null) throw new KeyNotFoundException("Invoice not found");
        item.Status = dto.Status;
        item.PaymentMethod = dto.PaymentMethod;
        if (dto.Status == "Paid") item.PaidDate = DateTime.UtcNow;
        await _repo.UpdateAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "Invoice", id, $"Invoice #{id} status updated to {dto.Status}");
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await _repo.GetByIdAsync(id);
        if (item == null) throw new KeyNotFoundException("Invoice not found");
        await _repo.DeleteAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "Invoice", id, $"Invoice #{id} deleted");
    }

    private static InvoiceDto Map(Invoice i) => new(
        i.Id, i.InvoiceNumber, i.PatientId,
        $"{i.Patient?.FirstName} {i.Patient?.LastName}".Trim(),
        i.AppointmentId, i.ConsultationFee, i.TreatmentFee, i.MedicineFee,
        i.AdditionalCharges, i.TotalAmount, i.Status, i.IssueDate, i.PaidDate,
        i.PaymentMethod, i.Notes);
}
