import { EmployeeSimple } from './employee.model';
import { SearchParams } from './paged-result.model';

export enum RequestType { Late = 1, Remote = 2, Permission = 3, EarlyLeave = 4 }
export enum RequestStatus { Pending = 1, Approved = 2, Rejected = 3, Cancelled = 4 }

export const REQUEST_TYPES = [
    { value: RequestType.Late, name: 'Late', label: 'Late Arrival' },
    { value: RequestType.Remote, name: 'Remote', label: 'Remote Work' },
    { value: RequestType.Permission, name: 'Permission', label: 'Permission' },
    { value: RequestType.EarlyLeave, name: 'EarlyLeave', label: 'Early Leave' }
];

export const REQUEST_STATUSES = [
    { value: RequestStatus.Pending, label: 'Pending' },
    { value: RequestStatus.Approved, label: 'Approved' },
    { value: RequestStatus.Rejected, label: 'Rejected' },
    { value: RequestStatus.Cancelled, label: 'Cancelled' }
];

export interface AttendanceRequest {
    id: string;
    employeeData: EmployeeSimple | null;
    requestType: string;
    requestStatus: string;
    requestDate: string;
    fromTime: string | null;
    toTime: string | null;
    reason: string | null;
}
export interface CreateAttendanceRequest {
    employeeId: string; requestType: RequestType; requestDate: string;
    fromTime: string | null; toTime: string | null; reason: string | null;
}
export interface UpdateAttendanceRequest {
    id: string; requestType: RequestType; requestDate: string;
    fromTime: string | null; toTime: string | null; reason: string | null;
}
export interface AttendanceRequestSearch extends SearchParams {
    employeeId?: string; requestType?: RequestType; requestStatus?: RequestStatus; fromDate?: Date; toDate?: Date;
}
export interface Attachment { id: string; fileName: string; fileSizeBytes: number; createdAt: string; }