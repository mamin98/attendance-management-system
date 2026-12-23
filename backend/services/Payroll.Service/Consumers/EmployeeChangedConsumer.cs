using AttendanceSystem.Contracts;
using MassTransit;
using Microsoft.EntityFrameworkCore;
using Payroll.Service.Domain;
using Payroll.Service.Data;

namespace Payroll.Service.Consumers;

public class EmployeeChangedConsumer(PayrollDbContext db) : IConsumer<EmployeeChanged>
{
    public async Task Consume(ConsumeContext<EmployeeChanged> context)
    {
        EmployeeChanged msg = context.Message;
        EmployeeReadModel? row = await db.Employees.FirstOrDefaultAsync(x => x.Id == msg.Id);

        if (row is null)
        {
            row = new EmployeeReadModel { Id = msg.Id };
            db.Employees.Add(row);
        }
        else if (msg.OccurredAtUtc <= row.SourceUpdatedAtUtc)        
            return;   // stale or duplicate event: ignore, so replays and reordering are harmless        

        row.NameEnglish = msg.NameEnglish;
        row.NameArabic = msg.NameArabic;
        row.Email = msg.Email;
        row.Role = msg.Role;
        row.IsDeleted = msg.IsDeleted;
        row.DepartmentIds = string.Join(',', msg.ActiveDepartmentIds);
        row.SourceUpdatedAtUtc = msg.OccurredAtUtc;

        await db.SaveChangesAsync();
    }
}