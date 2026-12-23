namespace Payroll.Service.Domain;

public class ShiftReadModel
{
    public Guid Id { get; set; }
    public string NameEnglish { get; set; } = string.Empty;
    public string NameArabic { get; set; } = string.Empty;
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int GracePeriodMinutes { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime SourceUpdatedAtUtc { get; set; }
}

public class ShiftDayReadModel
{
    public Guid Id { get; set; }
    public Guid ShiftId { get; set; }        // no FK, replaced wholesale by the consumer
    public DateOnly Day { get; set; }
    public bool IsOffDay { get; set; }
}

public class ShiftDayDetailReadModel
{
    public Guid Id { get; set; }
    public Guid ShiftDayId { get; set; }
    public Guid ShiftId { get; set; }
    public TimeOnly From { get; set; }
    public TimeOnly To { get; set; }
}