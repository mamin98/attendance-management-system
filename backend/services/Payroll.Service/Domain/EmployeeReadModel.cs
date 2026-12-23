namespace Payroll.Service.Domain;
    
    /// <summary>A local copy of what this service needs about an employee. Written only by the consumer.</summary>
    public class EmployeeReadModel
    {
        public Guid Id { get; set; }
        public string NameEnglish { get; set; } = string.Empty;
        public string NameArabic { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public bool IsDeleted { get; set; }
        public string DepartmentIds { get; set; } = string.Empty;   // comma-separated, used from slice 7
        public DateTime SourceUpdatedAtUtc { get; set; }            // guards against out-of-order events
    }

    public class EmployeeShiftReadModel
    {
        public Guid Id { get; set; }              // the monolith's assignment id
        public Guid EmployeeId { get; set; }
        public Guid ShiftId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime SourceUpdatedAtUtc { get; set; }
    }

