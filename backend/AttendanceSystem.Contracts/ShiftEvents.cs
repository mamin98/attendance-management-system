namespace AttendanceSystem.Contracts;

public record ShiftDayDetailData(TimeOnly From, TimeOnly To);

public record ShiftDayData(DateOnly Day, bool IsOffDay, ShiftDayDetailData[] Details);

/// <summary>Full state of one shift including its schedule. IsDeleted = true carries no days.</summary>
public record ShiftChanged(
    Guid Id,
    string NameEnglish,
    string NameArabic,
    DateTime? StartDate,
    DateTime? EndDate,
    int GracePeriodMinutes,
    bool IsDeleted,
    ShiftDayData[] Days,
    DateTime OccurredAtUtc
);

public record EmployeeShiftChanged(
    Guid Id,
    Guid EmployeeId,
    Guid ShiftId,
    DateTime StartDate,
    DateTime? EndDate,
    bool IsDeleted,
    DateTime OccurredAtUtc
);
