using AttendanceSystem.Contracts;
using MassTransit;
using Microsoft.EntityFrameworkCore;
using Payroll.Service.Data;
using Payroll.Service.Domain;

namespace Payroll.Service.Consumers;

public class EmployeeShiftChangedConsumer(PayrollDbContext db) : IConsumer<EmployeeShiftChanged>
{
    public async Task Consume(ConsumeContext<EmployeeShiftChanged> context)
    {
        EmployeeShiftChanged m = context.Message;
        EmployeeShiftReadModel? row = await db.EmployeeShifts.FirstOrDefaultAsync(x => x.Id == m.Id);

        if (row is null)
        {
            row = new EmployeeShiftReadModel { Id = m.Id };
            db.EmployeeShifts.Add(row);
        }
        else if (m.OccurredAtUtc <= row.SourceUpdatedAtUtc)
        {
            return;
        }

        row.EmployeeId = m.EmployeeId;
        row.ShiftId = m.ShiftId;
        row.StartDate = m.StartDate;
        row.EndDate = m.EndDate;
        row.IsDeleted = m.IsDeleted;
        row.SourceUpdatedAtUtc = m.OccurredAtUtc;

        await db.SaveChangesAsync();
    }
}