using AttendanceSystem.Application;
using AttendanceSystem.Domain;
using MassTransit;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AttendanceSystem.API;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/admin/resync")]
public class ResyncController(IUnitOfWork unitOfWork, IPublishEndpoint publishEndpoint)
    : ControllerBase
{
    [HttpPost("employees")]
    public async Task<IActionResult> ResyncEmployees()
    {
        var page = await unitOfWork.EmployeeRepository.GetAllWithPaginationAsync(
            new EmployeeSearchDto { Page = 1, PageSize = 100_000 }
        );

        foreach (var employee in page.Items)
            await publishEndpoint.Publish(employee.ToChangedEvent());

        await unitOfWork.SaveChangesAsync(); // flushes the outbox
        return Ok(
            ApiResponse<string>.SuccessResponse(null, $"Republished {page.Items.Count} employee(s)")
        );
    }

    [HttpPost("shifts")]
    public async Task<IActionResult> ResyncShifts()
    {
        IReadOnlyList<Shift> shifts = await unitOfWork.ShiftRepository.GetAllAsync();
        int count = 0;

        foreach (Shift shift in shifts)
        {
            if (shift is null)
                continue;

            await publishEndpoint.Publish(
                shift.ToChangedEvent(
                    shift.ShiftDays,
                    shift.ShiftDays.SelectMany(d => d.ShiftDayDetails ?? [])
                )
            );
            count++;
        }

        await unitOfWork.SaveChangesAsync();
        return Ok(ApiResponse<string>.SuccessResponse(null, $"Republished {count} shift(s)"));
    }

    [HttpPost("employee-shifts")]
    public async Task<IActionResult> ResyncEmployeeShifts()
    {
        IReadOnlyList<EmployeeShift> employeeShifts = await unitOfWork.EmployeeShiftRepository.GetAllAsync();
        List<EmployeeShift> valid =
        [
            .. employeeShifts.Where(x => x.EmployeeId.HasValue && x.ShiftId.HasValue),
        ];

        foreach (EmployeeShift item in valid)
            await publishEndpoint.Publish(item.ToChangedEvent());

        await unitOfWork.SaveChangesAsync();
        return Ok(
            ApiResponse<string>.SuccessResponse(null, $"Republished {valid.Count} assignment(s)")
        );
    }
}
