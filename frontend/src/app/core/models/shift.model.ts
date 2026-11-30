import { SearchParams } from './paged-result.model';

export const WEEKDAYS = [
    { id: 0, label: 'Sunday' }, 
    { id: 1, label: 'Monday' }, 
    { id: 2, label: 'Tuesday' },
    { id: 3, label: 'Wednesday' }, 
    { id: 4, label: 'Thursday' }, 
    { id: 5, label: 'Friday' }, 
    { id: 6, label: 'Saturday' }
];

export interface ShiftDayDetail { 
    id: string; 
    from: string; 
    to: string; 
}

export interface ShiftDay { 
    id: string; 
    day: string; 
    isOffDay: boolean; 
    details: ShiftDayDetail[]; }

export interface Shift {
    id: string; 
    nameEnglish: string; 
    nameArabic: string;
    startDate: string | null; 
    endDate: string | null; 
    gracePeriodMinutes: number; 
    days: ShiftDay[];
}

export interface CreateShiftDay { 
    day: string; 
    isOffDay: boolean; 
    details: { from: string; to: string }[]; 
}

export interface CreateShift {
    nameEnglish: string; 
    nameArabic: string; 
    startDate: string | null; 
    endDate: string | null;
    gracePeriodMinutes: number; 
    days: CreateShiftDay[];
}

export interface UpdateShift extends CreateShift { id: string; }

export type ShiftSearch = SearchParams;

export interface EmployeeShift {
    shiftId: string; 
    shiftNameEnglish: string; 
    shiftNameArabic: string; 
    startDate: string; 
    endDate: string | null;
}

export interface AssignShift { 
    employeeId: string; 
    shiftId: string; 
    startDate: string; 
    endDate: string | null; 
}