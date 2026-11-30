import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/models/api-response.model';
import { GeneratePayroll, PayrollRecord, SalaryStructure, SaveSalaryStructure } from '../../core/models/payroll.model';

@Injectable({ providedIn: 'root' })
export class PayrollService {
    private readonly http = inject(HttpClient);
    private readonly api = environment.apiUrl;

    getSalary(employeeId: string) {
        return this.http.get<ApiResponse<SalaryStructure>>(`${this.api}/SalaryStructures/employee/${employeeId}`);
    }
    saveSalary(dto: SaveSalaryStructure) {
        return this.http.post<ApiResponse<string>>(`${this.api}/SalaryStructures`, dto);
    }
    generate(dto: GeneratePayroll) {
        return this.http.post<ApiResponse<PayrollRecord[]>>(`${this.api}/Payroll/generate`, dto);
    }
    getHistory(employeeId: string) {
        return this.http.get<ApiResponse<PayrollRecord[]>>(`${this.api}/Payroll/employee/${employeeId}/history`);
    }
}