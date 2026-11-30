import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { DailyAttendanceDetail, MonthlyAttendanceReport } from '../../core/models/attendance-log.model';
import { UiService } from '../../core/services/ui.service';
import { toTimeInput } from '../../core/utils/date.util';
import { saveBlob } from '../../core/utils/download.util';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { EmployeeSelectComponent } from '../../shared/components/employee-select/employee-select.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AttendanceImportService } from './attendance.service';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

@Component({
    selector: 'app-attendance-report',
    standalone: true,
    imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule,
        MatSelectModule, PageHeaderComponent, DataTableComponent, EmployeeSelectComponent],
    template: `
    <app-page-header title="Monthly Attendance Report" />
    <div class="toolbar-row">
      <app-employee-select [control]="employee" [allowNone]="true" />
      <mat-form-field appearance="outline">
        <mat-label>Month</mat-label>
        <mat-select [formControl]="month">
          @for (m of months; track $index) { <mat-option [value]="$index + 1">{{ m }}</mat-option> }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Year</mat-label>
        <input matInput type="number" [formControl]="year" />
      </mat-form-field>
      <div>
        <button mat-flat-button color="primary" (click)="generate()" [disabled]="loading">Generate</button>
        <button mat-stroked-button (click)="export()" [disabled]="reports.length === 0"><mat-icon>download</mat-icon> Excel</button>
      </div>
    </div>

    <app-data-table [columns]="columns" [rows]="reports" [loading]="loading" [searchable]="false" [paged]="false">
      <ng-template #rowActions let-r>
        <button mat-icon-button (click)="selected = r" title="Daily details"><mat-icon>visibility</mat-icon></button>
      </ng-template>
    </app-data-table>

    @if (selected) {
      <h3>{{ selected.employeeNameEnglish }}: daily details</h3>
      <app-data-table [columns]="dayColumns" [rows]="selected.days" [searchable]="false" [paged]="false" />
    }`,
    styles: [`h3 { margin-top: 1.5rem; }`]
})
export class AttendanceReportComponent {
    private readonly service = inject(AttendanceImportService);
    private readonly ui = inject(UiService);

    readonly months = MONTHS;
    readonly employee = new FormControl<string | null>(null);
    readonly month = new FormControl(new Date().getMonth() + 1, { nonNullable: true });
    readonly year = new FormControl(new Date().getFullYear(), { nonNullable: true });
    reports: MonthlyAttendanceReport[] = [];
    selected: MonthlyAttendanceReport | null = null;
    loading = false;

    readonly columns: TableColumn<MonthlyAttendanceReport>[] = [
        { key: 'employee', label: 'Employee', value: (r) => r.employeeNameEnglish },
        { key: 'working', label: 'Working days', value: (r) => r.workingDaysInMonth },
        { key: 'present', label: 'Present', value: (r) => r.presentDays },
        { key: 'absent', label: 'Absent', value: (r) => r.absentDays },
        { key: 'leave', label: 'Leave', value: (r) => r.approvedLeaveDays },
        { key: 'remote', label: 'Remote', value: (r) => r.approvedRemoteDays },
        { key: 'perm', label: 'Permission', value: (r) => r.approvedPermissionDays },
        { key: 'hours', label: 'Hours', value: (r) => r.totalWorkedHours.toFixed(1) },
        { key: 'late', label: 'Late (days / min)', value: (r) => `${r.lateDaysCount} / ${r.totalLateMinutes}` },
        { key: 'early', label: 'Early (days / min)', value: (r) => `${r.earlyLeaveDaysCount} / ${r.totalEarlyLeaveMinutes}` },
        { key: 'policy', label: 'Policy exceeded', value: (r) => (r.latePolicyExceeded || r.earlyLeavePolicyExceeded ? 'Yes' : 'No') }
    ];

    readonly dayColumns: TableColumn<DailyAttendanceDetail>[] = [
        { key: 'date', label: 'Date', value: (d) => d.date.substring(0, 10) },
        { key: 'status', label: 'Status', type: 'status', value: (d) => d.status },
        { key: 'expected', label: 'Expected', value: (d) => d.expectedStart ? `${toTimeInput(d.expectedStart)} – ${toTimeInput(d.expectedEnd)}` : null },
        { key: 'actual', label: 'Actual', value: (d) => d.actualCheckIn ? `${toTimeInput(d.actualCheckIn)} – ${toTimeInput(d.actualCheckOut)}` : null },
        { key: 'late', label: 'Late (min)', value: (d) => d.lateMinutes },
        { key: 'early', label: 'Early (min)', value: (d) => d.earlyLeaveMinutes },
        { key: 'hours', label: 'Hours', value: (d) => d.workedHours.toFixed(1) }
    ];

    private get query() {
        return { month: this.month.value, year: this.year.value, employeeId: this.employee.value ?? undefined };
    }

    generate(): void {
        this.loading = true;
        this.selected = null;
        this.service.getReport(this.query).subscribe({
            next: (res) => { this.loading = false; this.reports = res.data ?? []; },
            error: (e) => { this.loading = false; this.reports = []; this.ui.error(e.message); }
        });
    }

    export(): void {
        const name = `AttendanceReport_${this.year.value}-${String(this.month.value).padStart(2, '0')}.xlsx`;
        this.service.exportReport(this.query).subscribe({
            next: (blob) => saveBlob(blob, name),
            error: (e) => this.ui.error(e.message)
        });
    }
}