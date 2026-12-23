namespace Payroll.Service.Domain;

public class SalaryStructure
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EmployeeId { get; set; } // no FK: Employee lives in another service
    public decimal BaseSalary { get; set; }
    public decimal LateDeductionPerMinute { get; set; }
    public decimal AbsenceDeductionPerDay { get; set; }
}
