import { SearchParams } from './paged-result.model';

export interface AttendanceLog {
    id: string; employeeId: string; employeeNameEnglish: string; employeeNameArabic: string;
    date: string; checkIn: string | null; checkOut: string | null; source: string;
}
export interface CreateAttendanceLog { employeeId: string; date: string; checkIn: string | null; checkOut: string | null; }
export interface UpdateAttendanceLog { id: string; checkIn: string | null; checkOut: string | null; }
export interface AttendanceLogSearch extends SearchParams { employeeId?: string; fromDate?: Date; toDate?: Date; }

export interface ImportAttendanceResult {
    totalRows: number; successCount: number; failedCount: number;
    errors: { rowNumber: number; employeeEmail: string | null; error: string | null }[];
}
export interface ReportQuery { month: number; year: number; employeeId?: string; departmentId?: string; }
export interface DailyAttendanceDetail {
    date: string; isWorkingDay: boolean; expectedStart: string | null; expectedEnd: string | null;
    actualCheckIn: string | null; actualCheckOut: string | null;
    lateMinutes: number; earlyLeaveMinutes: number; workedHours: number; status: string;
}
export interface MonthlyAttendanceReport {
    employeeId: string; employeeNameEnglish: string; employeeNameArabic: string; month: number; year: number;
    workingDaysInMonth: number; presentDays: number; absentDays: number;
    approvedLeaveDays: number; approvedRemoteDays: number; approvedPermissionDays: number;
    totalWorkedHours: number; lateDaysCount: number; totalLateMinutes: number;
    earlyLeaveDaysCount: number; totalEarlyLeaveMinutes: number;
    latePolicyExceeded: boolean; earlyLeavePolicyExceeded: boolean; days: DailyAttendanceDetail[];
}