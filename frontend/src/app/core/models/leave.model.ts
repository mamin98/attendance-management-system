import { EmployeeSimple } from './employee.model';
import { SearchParams } from './paged-result.model';

export interface LeaveType {
    id: string; 
    nameEnglish: string; 
    nameArabic: string;
    defaultDaysPerYear: number; 
    isPaid: boolean; 
    requiresApproval: boolean;
}
export interface CreateLeaveType {
    nameEnglish: string; 
    nameArabic: string; 
    defaultDaysPerYear: number; 
    isPaid: boolean; 
    requiresApproval: boolean;
}
export interface UpdateLeaveType extends CreateLeaveType { id: string; }
export interface LeaveBalance {
    id: string; leaveTypeId: string; leaveTypeNameEnglish: string; leaveTypeNameArabic: string;
    year: number; allocatedDays: number; usedDays: number; remainingDays: number;
}
export interface AllocateLeaveBalance { employeeId: string; leaveTypeId: string; year: number; allocatedDays: number; }
export interface LeaveRequest {
    id: string; employeeData: EmployeeSimple | null; leaveTypeId: string;
    leaveTypeNameEnglish: string; leaveTypeNameArabic: string;
    startDate: string; endDate: string; daysCount: number; reason: string; status: string;
}
export interface CreateLeaveRequest {
    employeeId: string; leaveTypeId: string; startDate: string; endDate: string; reason: string | null;
}
export interface UpdateLeaveRequest { id: string; startDate: string; endDate: string; reason: string | null; }
export interface LeaveRequestSearch extends SearchParams {
    employeeId?: string; leaveTypeId?: string; status?: number; fromDate?: Date; toDate?: Date;
}