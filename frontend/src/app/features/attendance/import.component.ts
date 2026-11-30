import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ImportAttendanceResult } from '../../core/models/attendance-log.model';
import { UiService } from '../../core/services/ui.service';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AttendanceImportService } from './attendance.service';

@Component({
    selector: 'app-attendance-import',
    standalone: true,
    imports: [MatButtonModule, MatCardModule, MatIconModule, PageHeaderComponent, DataTableComponent],
    template: `
    <app-page-header title="Import Attendance (Excel)" />
    <mat-card>
      <mat-card-content>
        <p>Upload an <strong>.xlsx</strong> file. Row 1 is the header. One row per employee per day:</p>
        <p><code>A: Employee email | B: Date (d-M-yyyy) | C: Check in (HH:mm) | D: Check out (HH:mm)</code></p>
        <p>Existing logs for the same employee and date are updated.</p>
        <input #fileInput type="file" hidden accept=".xlsx" (change)="onFile($event)" />
        <button mat-stroked-button (click)="fileInput.click()"><mat-icon>attach_file</mat-icon> Choose file</button>
        @if (file) { <span class="file-name">{{ file.name }}</span> }
        <div class="form-actions">
          <button mat-flat-button color="primary" [disabled]="!file || uploading" (click)="upload()">
            {{ uploading ? 'Importing...' : 'Import' }}
          </button>
        </div>
      </mat-card-content>
    </mat-card>

    @if (result) {
      <h3>Result: {{ result.totalRows }} rows, {{ result.successCount }} succeeded, {{ result.failedCount }} failed</h3>
      @if (result.errors.length > 0) {
        <app-data-table [columns]="errorColumns" [rows]="result.errors" [searchable]="false" [paged]="false" />
      }
    }`,
    styles: [`.file-name { margin-left: 1rem; } h3 { margin-top: 1.5rem; }`]
})
export class AttendanceImportComponent {
    private readonly service = inject(AttendanceImportService);
    private readonly ui = inject(UiService);
    file: File | null = null;
    result: ImportAttendanceResult | null = null;
    uploading = false;

    readonly errorColumns: TableColumn<ImportAttendanceResult['errors'][number]>[] = [
        { key: 'row', label: 'Row', value: (r) => r.rowNumber },
        { key: 'email', label: 'Email', value: (r) => r.employeeEmail },
        { key: 'error', label: 'Error', value: (r) => r.error }
    ];

    onFile(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.file = input.files?.[0] ?? null;
        this.result = null;
        input.value = '';
    }

    upload(): void {
        if (!this.file) return;
        this.uploading = true;
        this.service.import(this.file).subscribe({
            next: (res) => { this.uploading = false; this.result = res.data; this.ui.success(res.message); },
            error: (e) => { this.uploading = false; this.ui.error(e.message); }
        });
    }
}