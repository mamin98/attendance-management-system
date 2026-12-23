// using AttendanceSystem.Contracts;
// using MassTransit;
// using Microsoft.EntityFrameworkCore;
// using Payroll.Service.Domain;
// using Payroll.Service.Persistence;

// namespace Payroll.Service.Consumers;

// public class ShiftChangedConsumer(PayrollDbContext db) : IConsumer<ShiftChanged>
// {
//     public async Task Consume(ConsumeContext<ShiftChanged> context)
//     {
//         ShiftChanged m = context.Message;
//         ShiftReadModel? shift = await db.Shifts.FirstOrDefaultAsync(x => x.Id == m.Id);

//         if (shift is null)
//         {
//             shift = new ShiftReadModel { Id = m.Id };
//             db.Shifts.Add(shift);
//         }
//         else if (m.OccurredAtUtc <= shift.SourceUpdatedAtUtc)
//         {
//             return;   // stale or duplicate
//         }
//         else
//         {
//             // Replace the schedule wholesale. The delete is set-based, cascades to the details,
//             // and runs inside the same transaction as the consumer's SaveChanges.
//             await db.ShiftDays.Where(d => d.ShiftId == m.Id).ExecuteDeleteAsync();
//         }

//         shift.NameEnglish = m.NameEnglish;
//         shift.NameArabic = m.NameArabic;
//         shift.StartDate = m.StartDate;
//         shift.EndDate = m.EndDate;
//         shift.GracePeriodMinutes = m.GracePeriodMinutes;
//         shift.IsDeleted = m.IsDeleted;
//         shift.SourceUpdatedAtUtc = m.OccurredAtUtc;

//         db.ShiftDays.AddRange(m.Days.Select(d => new ShiftDayReadModel
//         {
//             ShiftId = m.Id,
//             Day = d.Day,
//             IsOffDay = d.IsOffDay,
//             Details = [.. d.Details.Select(x => new ShiftDayDetailReadModel { From = x.From, To = x.To })]
//         }));

//         await db.SaveChangesAsync();
//     }
// }