import { SearchParams } from './paged-result.model';

export interface Holiday {
    id: string; 
    nameEnglish: string; 
    nameArabic: string; 
    startDate: string; 
    endDate: string;
    departmentId: string | null; 
    departmentNameEnglish: string | null;
}
export interface CreateHoliday {
    nameEnglish: string; 
    nameArabic: string; 
    startDate: string; 
    endDate: string; 
    departmentId: string | null;
}
export interface UpdateHoliday extends CreateHoliday { id: string; }
export interface HolidaySearch extends SearchParams { departmentId?: string; }