import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CrudApiService, toParams } from '../../core/api/crud-api.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { AllocateLeaveBalance, CreateLeaveType, LeaveBalance, LeaveType, UpdateLeaveType } from '../../core/models/leave.model';
import { SearchParams } from '../../core/models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class LeaveTypeService extends CrudApiService<LeaveType, CreateLeaveType, UpdateLeaveType, SearchParams> {
    constructor() { super(inject(HttpClient), `${environment.apiUrl}/LeaveTypes`); }

    getAll() { return this.http.get<ApiResponse<LeaveType[]>>(this.baseUrl); }
    getBalances(employeeId: string, year?: number) {
        return this.http.get<ApiResponse<LeaveBalance[]>>(`${this.baseUrl}/employee/${employeeId}/balances`, { params: toParams({ year }) });
    }
    allocate(dto: AllocateLeaveBalance) {
        return this.http.post<ApiResponse<string>>(`${this.baseUrl}/allocate-balance`, dto);
    }
}