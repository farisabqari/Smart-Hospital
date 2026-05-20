namespace SmartHospitalAPI.DTOs;

public record ActivityLogDto(
    int Id, int? UserId, string UserName, string Action,
    string EntityType, int? EntityId, string Details, DateTime Timestamp);

public record PagedResult<T>(List<T> Items, int TotalCount, int Page, int PageSize)
{
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}
