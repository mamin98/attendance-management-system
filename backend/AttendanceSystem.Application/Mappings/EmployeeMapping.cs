using AttendanceSystem.Contracts;
using AttendanceSystem.Domain;

namespace AttendanceSystem.Application;

public static class EmployeeMapping
{
    public static EmployeeSimpleDto ToSimpleDto(this Employee entity)
    {
        return new EmployeeSimpleDto
        {
            Id = entity.Id,
            NameEnglish = entity.NameEnglish,
            NameArabic = entity.NameArabic,
        };
    }

    public static EmployeeDto ToDto(this Employee entity) =>
        new()
        {
            Id = entity.Id,
            NameEnglish = entity.NameEnglish,
            NameArabic = entity.NameArabic,
            Email = entity.Email,
            Role = entity.Role,
            Departments =
            [
                .. entity
                    .EmployeeDepartments.Where(ed => ed.Department is not null)
                    .Select(ed => ed.Department!.ToSimpleDto()),
            ],
        };

    public static EmployeeChanged ToChangedEvent(this Employee e) =>
        new(
            e.Id,
            e.NameEnglish,
            e.NameArabic,
            e.Email,
            e.Role.ToString(),
            e.IsDeleted,
            [
                .. e
                    .EmployeeDepartments.Where(d => d.EndDate == null && d.DepartmentId.HasValue)
                    .Select(d => d.DepartmentId!.Value),
            ],
            DateTime.UtcNow
        );
}
