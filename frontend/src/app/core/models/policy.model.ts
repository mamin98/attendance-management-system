export interface AttendancePolicy {
    id: string;
    name: string;
    maxLateMinutesPerMonth: number;
    maxPermissionsPerMonth: number;
    maxRemoteDaysPerMonth: number;
    maxEarlyLeavesPerMonth: number;
    requiresManagerApproval: boolean;
    departmentCount: number;
}
export interface CreateAttendancePolicy {
    name: string;
    maxLateMinutesPerMonth: number;
    maxPermissionsPerMonth: number;
    maxRemoteDaysPerMonth: number;
    maxEarlyLeavesPerMonth: number;
    requiresManagerApproval: boolean;
}
export interface UpdateAttendancePolicy extends CreateAttendancePolicy { id: string; }