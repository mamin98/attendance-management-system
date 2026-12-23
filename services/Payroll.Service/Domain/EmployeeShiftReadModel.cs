namespace Payroll.Service.Domain;

public class EmployeeShiftReadModel
{
    public Guid Id { get; set; }
    public Guid EmployeeId { get; set; }
    public Guid ShiftId { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime SourceUpdatedAtUtc { get; set; }
}