import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CrudApiService } from '../../core/api/crud-api.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { AssignShift, CreateShift, EmployeeShift, Shift, ShiftSearch, UpdateShift } from '../../core/models/shift.model';

@Injectable({ providedIn: 'root' })
export class ShiftService extends CrudApiService<Shift, CreateShift, UpdateShift, ShiftSearch> {
    constructor() { super(inject(HttpClient), `${environment.apiUrl}/Shifts`); }

    getAll() { return this.http.get<ApiResponse<Shift[]>>(this.baseUrl); }
    getEmployeeHistory(employeeId: string) {
        return this.http.get<ApiResponse<EmployeeShift[]>>(`${this.baseUrl}/employee/${employeeId}`);
    }
    assign(dto: AssignShift) { return this.http.post<ApiResponse<string>>(`${this.baseUrl}/assign`, dto); }
}