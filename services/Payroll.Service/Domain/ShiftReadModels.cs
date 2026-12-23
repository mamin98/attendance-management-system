namespace Payroll.Service.Domain;

public class ShiftReadModel
{
    public Guid Id { get; set; }
    public string NameEnglish { get; set; } = "";
    public string NameArabic { get; set; } = "";
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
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