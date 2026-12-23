namespace Payroll.Service.Domain;

public class SalaryStructure
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EmployeeId { get; set; }          // no FK: Employee lives in another service
    public decimal BasicSalary { get; set; }
    // + the other allowance/deduction fields from the monolith entity
}