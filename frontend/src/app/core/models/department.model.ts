import { EmployeeSimple } from "./employee.model";

export interface Department {
    id: string;
    nameEnglish: string;
    nameArabic: string;
    managerData: EmployeeSimple | null;
    employeeCount: number;
}

export interface CreateDepartment {
    nameEnglish: string;
    nameArabic: string;
    managerId: string | null;
}

export interface UpdateDepartment extends CreateDepartment {
    id: string;
}

export interface DepartmentSearchParams {
    page: number;
    pageSize: number;
    search?: string;
    managerId?: string;
}