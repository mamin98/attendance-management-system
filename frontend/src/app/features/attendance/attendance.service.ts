import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CrudApiService, toParams } from '../../core/api/crud-api.service';
import { ApiResponse } from '../../core/models/api-response.model';
import {
    AttendanceLog, AttendanceLogSearch, CreateAttendanceLog, ImportAttendanceResult,
    MonthlyAttendanceReport, ReportQuery, UpdateAttendanceLog
} from '../../core/models/attendance-log.model';

@Injectable({ providedIn: 'root' })
export class AttendanceLogService
    extends CrudApiService<AttendanceLog, CreateAttendanceLog, UpdateAttendanceLog, AttendanceLogSearch> {
    constructor() { super(inject(HttpClient), `${environment.apiUrl}/AttendanceLogs`); }
}

@Injectable({ providedIn: 'root' })
export class AttendanceImportService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}/AttendanceImport`;

    import(file: File) {
        const form = new FormData();
        form.append('file', file);
        return this.http.post<ApiResponse<ImportAttendanceResult>>(`${this.baseUrl}/import`, form);
    }
    getReport(query: ReportQuery) {
        return this.http.get<ApiResponse<MonthlyAttendanceReport[]>>(`${this.baseUrl}/report`, { params: toParams(query) });
    }
    exportReport(query: ReportQuery) {
        return this.http.get(`${this.baseUrl}/report/export`, { params: toParams(query), responseType: 'blob' });
    }
}