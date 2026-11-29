export interface SalaryStructure {
    id: string;
    employeeId: string;
    baseSalary: number;
    lateDeductionPerMinute: number;
    absenceDeductionPerDay: number;
}
export interface SaveSalaryStructure {
    employeeId: string;
    baseSalary: number;
    lateDeductionPerMinute: number;
    absenceDeductionPerDay: number;
}
export interface PayrollRecord {
    id: string;
    employeeId: string;
    employeeNameEnglish: string;
    employeeNameArabic: string;
    month: number;
    year: number;
    baseSalary: number;
    lateDeductionAmount: number;
    absenceDeductionAmount: number;
    totalDeductions: number;
    netSalary: number;
}
export interface GeneratePayroll {
    month: number;
    year: number;
    employeeId?: string;
    departmentId?: string;
}