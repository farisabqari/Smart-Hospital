using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IInvoiceService
{
    Task<List<InvoiceDto>> GetAllAsync();
    Task<InvoiceDto> GetByIdAsync(int id);
    Task<List<InvoiceDto>> GetByPatientAsync(int patientId);
    Task<InvoiceDto> CreateAsync(CreateInvoiceDto dto);
    Task<InvoiceDto> UpdateStatusAsync(int id, UpdateInvoiceStatusDto dto);
    Task DeleteAsync(int id);
}
