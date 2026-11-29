import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CrudApiService } from '../../core/api/crud-api.service';
import { ApiResponse } from '../../core/models/api-response.model';
import {
    Attachment, AttendanceRequest, AttendanceRequestSearch, CreateAttendanceRequest, UpdateAttendanceRequest
} from '../../core/models/attendance-request.model';

@Injectable({ providedIn: 'root' })
export class AttendanceRequestService
    extends CrudApiService<AttendanceRequest, CreateAttendanceRequest, UpdateAttendanceRequest, AttendanceRequestSearch> {
    constructor() { super(inject(HttpClient), `${environment.apiUrl}/AttendanceRequests`); }

    approve(id: string) { return this.http.post<ApiResponse<string>>(`${this.baseUrl}/${id}/approve`, {}); }
    reject(id: string) { return this.http.post<ApiResponse<string>>(`${this.baseUrl}/${id}/reject`, {}); }
    cancel(id: string) { return this.http.post<ApiResponse<string>>(`${this.baseUrl}/${id}/cancel`, {}); }
}

@Injectable({ providedIn: 'root' })
export class AttachmentService {
    private readonly http = inject(HttpClient);
    private url(requestId: string) { return `${environment.apiUrl}/attendance-requests/${requestId}/attachments`; }

    getAll(requestId: string) { return this.http.get<ApiResponse<Attachment[]>>(this.url(requestId)); }
    upload(requestId: string, file: File) {
        const form = new FormData();
        form.append('file', file);
        return this.http.post<ApiResponse<string>>(this.url(requestId), form);
    }
    download(requestId: string, attachmentId: string) {
        return this.http.get(`${this.url(requestId)}/${attachmentId}`, { responseType: 'blob' });
    }
    delete(requestId: string, attachmentId: string) {
        return this.http.delete<ApiResponse<string>>(`${this.url(requestId)}/${attachmentId}`);
    }
}