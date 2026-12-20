namespace AttendanceSystem.Contracts;

/// <summary>Carries the full state, so the consumer never has to call back to the monolith.</summary>
public record EmployeeChanged(
    Guid Id,
    string NameEnglish,
    string NameArabic,
    string Email,
    string Role,
    bool IsDeleted,
    Guid[] ActiveDepartmentIds,
    DateTime OccurredAtUtc
);
