using AttendanceSystem.Application;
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
}
