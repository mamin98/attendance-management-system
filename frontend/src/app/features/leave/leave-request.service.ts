import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CrudApiService } from '../../core/api/crud-api.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { CreateLeaveRequest, LeaveRequest, LeaveRequestSearch, UpdateLeaveRequest } from '../../core/models/leave.model';

@Injectable({ providedIn: 'root' })
export class LeaveRequestService
    extends CrudApiService<LeaveRequest, CreateLeaveRequest, UpdateLeaveRequest, LeaveRequestSearch> {
    constructor() { super(inject(HttpClient), `${environment.apiUrl}/LeaveRequests`); }

    approve(id: string) { return this.http.post<ApiResponse<string>>(`${this.baseUrl}/${id}/approve`, {}); }
    reject(id: string) { return this.http.post<ApiResponse<string>>(`${this.baseUrl}/${id}/reject`, {}); }
    cancel(id: string) { return this.http.post<ApiResponse<string>>(`${this.baseUrl}/${id}/cancel`, {}); }
}