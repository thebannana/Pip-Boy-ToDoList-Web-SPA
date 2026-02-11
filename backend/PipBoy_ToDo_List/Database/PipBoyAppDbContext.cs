using Microsoft.EntityFrameworkCore;
using PipBoy_ToDo_List.Data.Models;

namespace PipBoy_ToDo_List.Database
{
    public class PipBoyAppDbContext : DbContext
    {
        public PipBoyAppDbContext(DbContextOptions<PipBoyAppDbContext> options) : base(options) { }

        public DbSet<TaskItem> taskItems { get; set; }
    }
}
