using MassTransit;
using Microsoft.EntityFrameworkCore;
using Payroll.Service.Domain;

namespace Payroll.Service.Data;

public class PayrollDbContext(DbContextOptions<PayrollDbContext> options) : DbContext(options)
{
    public DbSet<SalaryStructure> SalaryStructures => Set<SalaryStructure>();

    // Read models, fed by events from the monolith
    public DbSet<EmployeeReadModel> Employees => Set<EmployeeReadModel>();
    public DbSet<ShiftReadModel> Shifts => Set<ShiftReadModel>();
    public DbSet<ShiftDayReadModel> ShiftDays => Set<ShiftDayReadModel>();
    public DbSet<ShiftDayDetailReadModel> ShiftDayDetails => Set<ShiftDayDetailReadModel>();
    public DbSet<EmployeeShiftReadModel> EmployeeShifts => Set<EmployeeShiftReadModel>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);

        b.Entity<SalaryStructure>(e =>
        {
            e.HasIndex(x => x.EmployeeId).IsUnique();
            e.Property(x => x.BaseSalary).HasColumnType("decimal(12,2)");
            e.Property(x => x.LateDeductionPerMinute).HasColumnType("decimal(12,2)");
            e.Property(x => x.AbsenceDeductionPerDay).HasColumnType("decimal(12,2)");
        });

        b.Entity<EmployeeReadModel>(e =>
        {
            e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.NameEnglish).HasMaxLength(200);
            e.Property(x => x.NameArabic).HasMaxLength(200);
            e.Property(x => x.Email).HasMaxLength(200);
            e.Property(x => x.Role).HasMaxLength(50);
        });

        // Ids of the shift read models come from the monolith, never generated here
        b.Entity<ShiftReadModel>().Property(x => x.Id).ValueGeneratedNever();
        b.Entity<ShiftDayReadModel>().Property(x => x.Id).ValueGeneratedNever();
        b.Entity<ShiftDayDetailReadModel>().Property(x => x.Id).ValueGeneratedNever();
        b.Entity<EmployeeShiftReadModel>().Property(x => x.Id).ValueGeneratedNever();

        // No foreign keys between aggregates: events can arrive in any order
        b.Entity<ShiftDayReadModel>().HasIndex(x => x.ShiftId);
        b.Entity<ShiftDayDetailReadModel>().HasIndex(x => x.ShiftId);
        b.Entity<ShiftDayDetailReadModel>().HasIndex(x => x.ShiftDayId);
        b.Entity<EmployeeShiftReadModel>().HasIndex(x => x.EmployeeId);
        b.Entity<EmployeeShiftReadModel>().HasIndex(x => x.ShiftId);

        b.AddInboxStateEntity();     // consumers remember processed messages (idempotency)
        b.AddOutboxMessageEntity();
        b.AddOutboxStateEntity();
    }
}