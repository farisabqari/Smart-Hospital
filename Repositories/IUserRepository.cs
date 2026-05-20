using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetUserWithRoleAsync(int id);
}
