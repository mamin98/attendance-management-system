import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/api-response.model';
import {
    CreateEmployee,
    Employee,
    EmployeeSearchParams,
    UpdateEmployee
} from '../../core/models/employee.model';
import { PagedResult } from '../../core/models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
    private readonly baseUrl = `${environment.apiUrl}/Employees`;

    constructor(private http: HttpClient) { }

    getPaged(params: EmployeeSearchParams): Observable<ApiResponse<PagedResult<Employee>>> {
        let httpParams = new HttpParams()
            .set('page', params.page)
            .set('pageSize', params.pageSize);

        if (params.search) httpParams = httpParams.set('search', params.search);
        if (params.role !== undefined) httpParams = httpParams.set('role', params.role);
        if (params.departmentId) httpParams = httpParams.set('departmentId', params.departmentId);
        if (params.isActive !== undefined) httpParams = httpParams.set('isActive', params.isActive);

        return this.http.get<ApiResponse<PagedResult<Employee>>>(`${this.baseUrl}/paged`, {
            params: httpParams
        });
    }

    getById(id: string): Observable<ApiResponse<Employee>> {
        return this.http.get<ApiResponse<Employee>>(`${this.baseUrl}/${id}`);
    }

    create(dto: CreateEmployee): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(this.baseUrl, dto);
    }

    update(id: string, dto: UpdateEmployee): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(`${this.baseUrl}/${id}`, dto);
    }

    deactivate(id: string): Observable<ApiResponse<string>> {
        return this.http.delete<ApiResponse<string>>(`${this.baseUrl}/${id}`);
    }
}