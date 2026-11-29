import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { AttendanceRequest, REQUEST_STATUSES, RequestStatus } from '../../core/models/attendance-request.model';
import { AuthService } from '../../core/services/auth.service';
import { TokenStorageService } from '../../core/services/token-storage.service';
import { UiService } from '../../core/services/ui.service';
import { toTimeInput } from '../../core/utils/date.util';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AttachmentsDialogComponent } from './attachments-dialog.component';
import { AttendanceRequestService } from './attendance-request.service';

@Component({
    selector: 'app-request-list',
    standalone: true,
    imports: [FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatSelectModule,
        PageHeaderComponent, DataTableComponent],
    template: `
    <app-page-header title="Attendance Requests">
      <a mat-flat-button color="primary" routerLink="/requests/new"><mat-icon>add</mat-icon> New Request</a>
    </app-page-header>

    <mat-form-field appearance="outline" style="width: 220px">
      <mat-label>Status</mat-label>
      <mat-select [(ngModel)]="status" (ngModelChange)="reload()">
        <mat-option [value]="null">All</mat-option>
        @for (s of statuses; track s.value) { <mat-option [value]="s.value">{{ s.label }}</mat-option> }
      </mat-select>
    </mat-form-field>

    <app-data-table [columns]="columns" [rows]="rows" [totalCount]="total" [page]="page" [pageSize]="pageSize"
      [loading]="loading" [searchable]="isReviewer" (pageChange)="onPage($event)" (searchChange)="onSearch($event)">
      <ng-template #rowActions let-r>
        <div class="row-actions">
          <button mat-icon-button (click)="openAttachments(r)" title="Attachments"><mat-icon>attach_file</mat-icon></button>
          @if (canReview(r)) {
            <button mat-icon-button color="primary" (click)="act(r, 'approve')" title="Approve"><mat-icon>check_circle</mat-icon></button>
            <button mat-icon-button color="warn" (click)="act(r, 'reject')" title="Reject"><mat-icon>cancel</mat-icon></button>
          }
          @if (isOwnPending(r)) {
            <button mat-icon-button (click)="edit(r)" title="Edit"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button (click)="act(r, 'cancel')" title="Cancel request"><mat-icon>block</mat-icon></button>
          }
        </div>
      </ng-template>
    </app-data-table>`
})
export class RequestListComponent implements OnInit {
    private readonly service = inject(AttendanceRequestService);
    private readonly auth = inject(AuthService);
    private readonly tokens = inject(TokenStorageService);
    private readonly ui = inject(UiService);
    private readonly dialog = inject(MatDialog);
    private readonly router = inject(Router);

    readonly isReviewer = this.auth.hasRole('Admin', 'Manager');
    readonly myId = this.tokens.getEmployeeId();
    readonly statuses = REQUEST_STATUSES;
    rows: AttendanceRequest[] = [];
    total = 0; page = 1; pageSize = 10; search = ''; loading = false;
    status: RequestStatus | null = null;

    readonly columns: TableColumn<AttendanceRequest>[] = [
        ...(this.isReviewer
            ? [{ key: 'employee', label: 'Employee', value: (r: AttendanceRequest) => r.employeeData?.nameEnglish }]
            : []),
        { key: 'type', label: 'Type', value: (r) => r.requestType },
        { key: 'date', label: 'Date', value: (r) => r.requestDate.substring(0, 10) },
        { key: 'time', label: 'Time', value: (r) => r.fromTime && r.toTime ? `${toTimeInput(r.fromTime)} – ${toTimeInput(r.toTime)}` : null },
        { key: 'status', label: 'Status', type: 'status', value: (r) => r.requestStatus },
        { key: 'reason', label: 'Reason', value: (r) => r.reason }
    ];

    ngOnInit(): void { this.load(); }

    load(): void {
        this.loading = true;
        this.service.getPaged({
            page: this.page,
            pageSize: this.pageSize,
            search: this.search || undefined,
            requestStatus: this.status ?? undefined,
            // Employees only ever see their own requests; reviewers see everyone's
            employeeId: this.isReviewer ? undefined : this.myId ?? undefined
        }).subscribe({
            next: (res) => { this.loading = false; this.rows = res.data?.items ?? []; this.total = res.data?.totalCount ?? 0; },
            error: () => { this.loading = false; this.rows = []; this.total = 0; } // API answers 404 for "no results"
        });
    }
    reload(): void { this.page = 1; this.load(); }
    onSearch(value: string): void { this.search = value; this.reload(); }
    onPage(e: { page: number; pageSize: number }): void { this.page = e.page; this.pageSize = e.pageSize; this.load(); }

    canReview(r: AttendanceRequest): boolean { return this.isReviewer && r.requestStatus === 'Pending'; }
    isOwnPending(r: AttendanceRequest): boolean { return r.requestStatus === 'Pending' && r.employeeData?.id === this.myId; }
    edit(r: AttendanceRequest): void { this.router.navigate(['/requests', r.id, 'edit']); }
    openAttachments(r: AttendanceRequest): void {
        this.dialog.open(AttachmentsDialogComponent, { data: { requestId: r.id }, width: '480px' });
    }

    act(r: AttendanceRequest, action: 'approve' | 'reject' | 'cancel'): void {
        this.ui.confirm(`${action[0].toUpperCase()}${action.slice(1)} request`, `Are you sure you want to ${action} this ${r.requestType} request?`)
            .pipe(filter(Boolean), switchMap(() => this.service[action](r.id)))
            .subscribe({
                next: (res) => { this.ui.success(res.message); this.load(); },
                error: (e) => this.ui.error(e.message)
            });
    }
}