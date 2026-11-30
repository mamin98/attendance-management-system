import { Component, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { AttendanceLog } from '../../core/models/attendance-log.model';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { toTimeInput } from '../../core/utils/date.util';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { EmployeeSelectComponent } from '../../shared/components/employee-select/employee-select.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AttendanceLogService } from './attendance.service';

@Component({
    selector: 'app-log-list',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatDatepickerModule, MatFormFieldModule, MatIconModule,
        MatInputModule, PageHeaderComponent, DataTableComponent, EmployeeSelectComponent],
    template: `
    <app-page-header title="Attendance Logs">
      <a mat-flat-button color="primary" routerLink="/attendance/logs/new"><mat-icon>add</mat-icon> Add Log</a>
    </app-page-header>

    <div class="toolbar-row">
      <app-employee-select [control]="employee" [allowNone]="true" />
      <mat-form-field appearance="outline">
        <mat-label>From</mat-label>
        <input matInput [matDatepicker]="from" [formControl]="fromDate" />
        <mat-datepicker-toggle matSuffix [for]="from" /><mat-datepicker #from />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>To</mat-label>
        <input matInput [matDatepicker]="to" [formControl]="toDate" />
        <mat-datepicker-toggle matSuffix [for]="to" /><mat-datepicker #to />
      </mat-form-field>
      <div>
        <button mat-flat-button color="primary" (click)="reload()">Apply</button>
        <button mat-button (click)="clear()">Clear</button>
      </div>
    </div>

    <app-data-table [columns]="columns" [rows]="rows" [totalCount]="total" [page]="page" [pageSize]="pageSize"
      [loading]="loading" [searchable]="false" (pageChange)="onPage($event)">
      <ng-template #rowActions let-r>
        <div class="row-actions">
          <button mat-icon-button (click)="edit(r)" title="Edit"><mat-icon>edit</mat-icon></button>
          @if (isAdmin) {
            <button mat-icon-button color="warn" (click)="remove(r)" title="Delete"><mat-icon>delete</mat-icon></button>
          }
        </div>
      </ng-template>
    </app-data-table>`
})
export class LogListComponent implements OnInit {
    private readonly service = inject(AttendanceLogService);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    readonly isAdmin = inject(AuthService).hasRole('Admin');

    readonly employee = new FormControl<string | null>(null);
    readonly fromDate = new FormControl<Date | null>(null);
    readonly toDate = new FormControl<Date | null>(null);
    rows: AttendanceLog[] = [];
    total = 0; page = 1; pageSize = 10; loading = false;

    readonly columns: TableColumn<AttendanceLog>[] = [
        { key: 'employee', label: 'Employee', value: (r) => r.employeeNameEnglish },
        { key: 'date', label: 'Date', value: (r) => r.date.substring(0, 10) },
        { key: 'in', label: 'Check in', value: (r) => toTimeInput(r.checkIn) },
        { key: 'out', label: 'Check out', value: (r) => toTimeInput(r.checkOut) },
        { key: 'source', label: 'Source', value: (r) => r.source }
    ];

    ngOnInit(): void { this.load(); }
    load(): void {
        this.loading = true;
        this.service.getPaged({
            page: this.page, pageSize: this.pageSize,
            employeeId: this.employee.value ?? undefined,
            fromDate: this.fromDate.value ?? undefined,
            toDate: this.toDate.value ?? undefined
        }).subscribe({
            next: (res) => { this.loading = false; this.rows = res.data?.items ?? []; this.total = res.data?.totalCount ?? 0; },
            error: () => { this.loading = false; this.rows = []; this.total = 0; }
        });
    }
    reload(): void { this.page = 1; this.load(); }
    clear(): void { this.employee.reset(); this.fromDate.reset(); this.toDate.reset(); this.reload(); }
    onPage(e: { page: number; pageSize: number }): void { this.page = e.page; this.pageSize = e.pageSize; this.load(); }
    edit(r: AttendanceLog): void { this.router.navigate(['/attendance/logs', r.id, 'edit']); }
    remove(r: AttendanceLog): void {
        this.ui.confirm('Delete log', `Delete the log of ${r.employeeNameEnglish} on ${r.date.substring(0, 10)}?`)
            .pipe(filter(Boolean), switchMap(() => this.service.delete(r.id)))
            .subscribe({ next: (res) => { this.ui.success(res.message); this.load(); }, error: (e) => this.ui.error(e.message) });
    }
}