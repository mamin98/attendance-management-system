using AttendanceSystem.Contracts;
using MassTransit;
using Microsoft.EntityFrameworkCore;
using Payroll.Service.Domain;
using Payroll.Service.Data;

namespace Payroll.Service.Consumers;

public class ShiftChangedConsumer(PayrollDbContext db) : IConsumer<ShiftChanged>
{
    public async Task Consume(ConsumeContext<ShiftChanged> context)
    {
        ShiftChanged msg = context.Message;
        ShiftReadModel? shift = await db.Shifts.FirstOrDefaultAsync(x => x.Id == msg.Id);

        if (shift is null)
        {
            shift = new ShiftReadModel { Id = msg.Id };
            db.Shifts.Add(shift);
        }
        else if (msg.OccurredAtUtc <= shift.SourceUpdatedAtUtc)        
            return; // stale or duplicate event        

        shift.NameEnglish = msg.NameEnglish;
        shift.NameArabic = msg.NameArabic;
        shift.StartDate = msg.StartDate;
        shift.EndDate = msg.EndDate;
        shift.GracePeriodMinutes = msg.GracePeriodMinutes;
        shift.IsDeleted = msg.IsDeleted;
        shift.SourceUpdatedAtUtc = msg.OccurredAtUtc;

        // The event carries the full schedule, so replace it wholesale
        await db.ShiftDayDetails.Where(x => x.ShiftId == msg.Id).ExecuteDeleteAsync();
        await db.ShiftDays.Where(x => x.ShiftId == msg.Id).ExecuteDeleteAsync();

        if (!msg.IsDeleted)
        {
            foreach (ShiftDayData d in msg.Days)
            {
                var day = new ShiftDayReadModel
                {
                    Id = Guid.NewGuid(),
                    ShiftId = msg.Id,
                    Day = d.Day,
                    IsOffDay = d.IsOffDay
                };
                db.ShiftDays.Add(day);

                foreach (ShiftDayDetailData det in d.Details)
                    db.ShiftDayDetails.Add(new ShiftDayDetailReadModel
                    {
                        Id = Guid.NewGuid(),
                        ShiftDayId = day.Id,
                        ShiftId = msg.Id,
                        From = det.From,
                        To = det.To
                    });
            }
        }

        await db.SaveChangesAsync();
    }
}