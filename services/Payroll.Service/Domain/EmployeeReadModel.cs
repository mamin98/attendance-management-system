namespace Payroll.Service.Domain;

public class EmployeeReadModel
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = "";
    public bool IsActive { get; set; }
    public DateTime SourceUpdatedAtUtc { get; set; }   // guard against stale/out-of-order events
}