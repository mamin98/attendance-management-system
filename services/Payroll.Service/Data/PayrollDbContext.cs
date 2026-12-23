using MassTransit;
using Microsoft.EntityFrameworkCore;
using Payroll.Service.Domain;

namespace Payroll.Service.Data;

public class PayrollDbContext(DbContextOptions<PayrollDbContext> options) : DbContext(options)
{
    public DbSet<SalaryStructure> SalaryStructures => Set<SalaryStructure>();
    public DbSet<EmployeeReadModel> Employees => Set<EmployeeReadModel>();
    public DbSet<ShiftReadModel> Shifts => Set<ShiftReadModel>();
    public DbSet<ShiftDayReadModel> ShiftDays => Set<ShiftDayReadModel>();
    public DbSet<ShiftDayDetailReadModel> ShiftDayDetails => Set<ShiftDayDetailReadModel>();
    public DbSet<EmployeeShiftReadModel> EmployeeShifts => Set<EmployeeShiftReadModel>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        // inbox/outbox tables for MassTransit (idempotent consumers + reliable publish)
        b.AddInboxStateEntity();
        b.AddOutboxMessageEntity();
        b.AddOutboxStateEntity();

        // ids come from the monolith, never generated here
        b.Entity<EmployeeReadModel>().Property(x => x.Id).ValueGeneratedNever();
        b.Entity<ShiftReadModel>().Property(x => x.Id).ValueGeneratedNever();
        b.Entity<ShiftDayReadModel>().Property(x => x.Id).ValueGeneratedNever();
        b.Entity<ShiftDayDetailReadModel>().Property(x => x.Id).ValueGeneratedNever();
        b.Entity<EmployeeShiftReadModel>().Property(x => x.Id).ValueGeneratedNever();

        b.Entity<SalaryStructure>().HasIndex(x => x.EmployeeId).IsUnique();
        b.Entity<SalaryStructure>().Property(x => x.BasicSalary).HasPrecision(18, 2);
    }
}