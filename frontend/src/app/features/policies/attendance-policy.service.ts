import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CrudApiService } from '../../core/api/crud-api.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { SearchParams } from '../../core/models/paged-result.model';
import { AttendancePolicy, CreateAttendancePolicy, UpdateAttendancePolicy } from '../../core/models/policy.model';

@Injectable({ providedIn: 'root' })
export class AttendancePolicyService
    extends CrudApiService<AttendancePolicy, CreateAttendancePolicy, UpdateAttendancePolicy, SearchParams> {
    constructor() { super(inject(HttpClient), `${environment.apiUrl}/AttendancePolicies`); }

    assignToDepartment(departmentId: string, policyId: string) {
        return this.http.post<ApiResponse<string>>(`${this.baseUrl}/assign-department`, { departmentId, policyId });
    }
}