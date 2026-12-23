FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["AttendanceSystem.Contracts/AttendanceSystem.Contracts.csproj", "AttendanceSystem.Contracts/"]
COPY ["services/Payroll.Service/Payroll.Service.csproj", "services/Payroll.Service/"]
RUN dotnet restore "services/Payroll.Service/Payroll.Service.csproj"
COPY . .
WORKDIR /src/services/Payroll.Service
RUN dotnet publish -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/* \
    && groupadd -r appgroup && useradd -r -g appgroup appuser
COPY --from=build /app/publish .
USER appuser
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD curl -f http://localhost:8080/health || exit 1
ENTRYPOINT ["dotnet", "Payroll.Service.dll"]