import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/api-response.model';
import {
    CreateDepartment,
    Department,
    DepartmentSearchParams,
    UpdateDepartment
} from '../../core/models/department.model';
import { PagedResult } from '../../core/models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
    private readonly baseUrl = `${environment.apiUrl}/Departments`;

    constructor(private http: HttpClient) { }

    getPaged(params: DepartmentSearchParams): Observable<ApiResponse<PagedResult<Department>>> {
        let httpParams = new HttpParams().set('page', params.page).set('pageSize', params.pageSize);
        if (params.search) httpParams = httpParams.set('search', params.search);
        if (params.managerId) httpParams = httpParams.set('managerId', params.managerId);

        return this.http.get<ApiResponse<PagedResult<Department>>>(`${this.baseUrl}/paged`, {
            params: httpParams
        });
    }

    getById(id: string): Observable<ApiResponse<Department>> {
        return this.http.get<ApiResponse<Department>>(`${this.baseUrl}/${id}`);
    }

    create(dto: CreateDepartment): Observable<ApiResponse<string>> {
        return this.http.post<ApiResponse<string>>(this.baseUrl, dto);
    }

    update(id: string, dto: UpdateDepartment): Observable<ApiResponse<string>> {
        return this.http.put<ApiResponse<string>>(`${this.baseUrl}/${id}`, dto);
    }

    delete(id: string): Observable<ApiResponse<string>> {
        return this.http.delete<ApiResponse<string>>(`${this.baseUrl}/${id}`);
    }
}