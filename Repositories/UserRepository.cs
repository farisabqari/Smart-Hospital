using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public class UserRepository : Repository<User>, IUserRepository
{
    public UserRepository(AppDbContext context) : base(context) { }

    public async Task<User?> GetByUsernameAsync(string username)
        => await _dbSet.Include(u => u.Role).FirstOrDefaultAsync(u => u.Username == username);

    public async Task<User?> GetUserWithRoleAsync(int id)
        => await _dbSet.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == id);
}
