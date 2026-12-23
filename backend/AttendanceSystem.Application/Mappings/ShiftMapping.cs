using AttendanceSystem.Contracts;
using AttendanceSystem.Domain;

namespace AttendanceSystem.Application;

public static class ShiftMapping
{
    public static ShiftDto ToDto(this Shift entity) =>
        new()
        {
            Id = entity.Id,
            NameEnglish = entity.NameEnglish,
            NameArabic = entity.NameArabic,
            StartDate = entity.StartDate.ToString() ?? string.Empty,
            EndDate = entity.EndDate.ToString() ?? string.Empty,
            GracePeriodMinutes = entity.GracePeriodMinutes,
            Days =
            [
                .. entity
                    .ShiftDays.OrderBy(d => d.Day)
                    .Select(d => new ShiftDayDto
                    {
                        Id = d.Id,
                        Day = d.Day.ToString() ?? string.Empty,
                        IsOffDay = d.IsOffDay,
                        ShiftDayDetails =
                        [
                            .. (d.ShiftDayDetails ?? [])
                                .OrderBy(x => x.From)
                                .Select(x => new ShiftDayDetailDto
                                {
                                    Id = x.Id,
                                    FromTime = x.From.ToString(),
                                    ToTime = x.To.ToString(),
                                }),
                        ],
                    }),
            ],
        };

    public static ShiftChanged ToChangedEvent(
        this Shift s,
        IEnumerable<ShiftDay> days,
        IEnumerable<ShiftDayDetail> details
    )
    {
        ILookup<Guid, ShiftDayDetail> detailsByDay = details.ToLookup(d => d.ShiftDayId);

        return new ShiftChanged(
            s.Id,
            s.NameEnglish,
            s.NameArabic,
            s.StartDate,
            s.EndDate,
            s.GracePeriodMinutes,
            s.IsDeleted,
            [
                .. days.OrderBy(d => d.Day)
                    .Select(d => new ShiftDayData(
                        d.Day,
                        d.IsOffDay,
                        [
                            .. detailsByDay[d.Id]
                                .OrderBy(x => x.From)
                                .Select(x => new ShiftDayDetailData(x.From, x.To)),
                        ]
                    )),
            ],
            DateTime.UtcNow
        );
    }
}
