export enum EmployeeRole {
    Employee = 1,
    Manager = 2,
    Admin = 3
}

export interface DepartmentSimple {
    id: string;
    nameEnglish: string;
    nameArabic: string;
}

export interface Employee {
    id: string;
    nameEnglish: string;
    nameArabic: string;
    email: string;
    role: EmployeeRole;
    departments: DepartmentSimple[];
}

export interface CreateEmployee {
    nameEnglish: string;
    nameArabic: string;
    email: string;
    role: EmployeeRole;
    password: string;
    departmentIds: string[];
}

export interface UpdateEmployee {
    id: string;
    nameEnglish: string;
    nameArabic: string;
    email: string;
    role: EmployeeRole;
    departmentIds: string[];
}

export interface EmployeeSearchParams {
    page: number;
    pageSize: number;
    search?: string;
    role?: EmployeeRole;
    departmentId?: string;
    isActive?: boolean;
}
export interface EmployeeSimple {
    id: string;
    nameEnglish: string;
    nameArabic: string;
}