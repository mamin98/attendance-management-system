using AttendanceSystem.Application;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace AttendanceSystem.Infrastructure;

public class AttendanceDbContextFactory : IDesignTimeDbContextFactory<AttendanceDbContext>
{
    public AttendanceDbContext CreateDbContext(string[] args)
    {
        var basePath = Path.Combine(Directory.GetCurrentDirectory(), "..", "AttendanceSystem.API");

        IConfigurationRoot configuration = new ConfigurationBuilder()
            .SetBasePath(basePath)
            .AddJsonFile("appsettings.json", optional: false)
            .AddJsonFile("appsettings.Development.json", optional: true)
            .Build();

        var connectionString = configuration.GetConnectionString("DefaultConnection");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "DefaultConnection was not found in appsettings.json."
            );
        }

        var optionsBuilder = new DbContextOptionsBuilder<AttendanceDbContext>();

        optionsBuilder.UseSqlServer(connectionString);

        return new AttendanceDbContext(optionsBuilder.Options, new DesignTimeCurrentUserService());
    }
}

internal class DesignTimeCurrentUserService : ICurrentUserService
{
    public string UserId => "Migration";
    public string UserEmail => "migration@localhost";
    public string UserRole => "System";
    public bool IsAuthenticated => false;
}
