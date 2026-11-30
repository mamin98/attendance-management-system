import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { REQUEST_STATUSES } from '../../core/models/attendance-request.model';
import { LeaveBalance, LeaveRequest } from '../../core/models/leave.model';
import { AuthService } from '../../core/services/auth.service';
import { TokenStorageService } from '../../core/services/token-storage.service';
import { UiService } from '../../core/services/ui.service';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { LeaveTypeService } from '../leave-types/leave-type.service';
import { LeaveRequestService } from './leave-request.service';

@Component({
    selector: 'app-leave-request-list',
    standalone: true,
    imports: [FormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatSelectModule,
        PageHeaderComponent, DataTableComponent],
    template: `
    <app-page-header title="Leave Requests">
      <a mat-flat-button color="primary" routerLink="/leave/new"><mat-icon>add</mat-icon> New Leave Request</a>
    </app-page-header>

    @if (balances.length > 0) {
      <div class="balances">
        @for (b of balances; track b.id) {
          <mat-card><mat-card-content>
            <strong>{{ b.leaveTypeNameEnglish }}</strong>
            <div>{{ b.remainingDays }} of {{ b.allocatedDays }} days left ({{ b.year }})</div>
          </mat-card-content></mat-card>
        }
      </div>
    }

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
          @if (isReviewer && r.status === 'Pending') {
            <button mat-icon-button color="primary" (click)="act(r, 'approve')" title="Approve"><mat-icon>check_circle</mat-icon></button>
            <button mat-icon-button color="warn" (click)="act(r, 'reject')" title="Reject"><mat-icon>cancel</mat-icon></button>
          }
          @if (isOwn(r) && r.status === 'Pending') {
            <button mat-icon-button (click)="edit(r)" title="Edit"><mat-icon>edit</mat-icon></button>
          }
          @if (isOwn(r) && (r.status === 'Pending' || r.status === 'Approved')) {
            <button mat-icon-button (click)="act(r, 'cancel')" title="Cancel"><mat-icon>block</mat-icon></button>
          }
        </div>
      </ng-template>
    </app-data-table>`,
    styles: [`.balances { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; }`]
})
export class LeaveRequestListComponent implements OnInit {
    private readonly service = inject(LeaveRequestService);
    private readonly leaveTypes = inject(LeaveTypeService);
    private readonly auth = inject(AuthService);
    private readonly tokens = inject(TokenStorageService);
    private readonly ui = inject(UiService);
    private readonly router = inject(Router);

    readonly isReviewer = this.auth.hasRole('Admin', 'Manager');
    readonly myId = this.tokens.getEmployeeId();
    readonly statuses = REQUEST_STATUSES;
    rows: LeaveRequest[] = [];
    balances: LeaveBalance[] = [];
    total = 0; page = 1; pageSize = 10; search = ''; loading = false;
    status: number | null = null;

    readonly columns: TableColumn<LeaveRequest>[] = [
        ...(this.isReviewer ? [{ key: 'employee', label: 'Employee', value: (r: LeaveRequest) => r.employeeData?.nameEnglish }] : []),
        { key: 'type', label: 'Type', value: (r) => r.leaveTypeNameEnglish },
        { key: 'from', label: 'From', value: (r) => r.startDate.substring(0, 10) },
        { key: 'to', label: 'To', value: (r) => r.endDate.substring(0, 10) },
        { key: 'days', label: 'Days', value: (r) => r.daysCount },
        { key: 'status', label: 'Status', type: 'status', value: (r) => r.status },
        { key: 'reason', label: 'Reason', value: (r) => r.reason }
    ];

    ngOnInit(): void {
        this.load();
        this.loadBalances();
    }

    private loadBalances(): void {
        if (!this.myId) return;
        this.leaveTypes.getBalances(this.myId, new Date().getFullYear()).subscribe({
            next: (res) => (this.balances = res.data ?? []),
            error: () => (this.balances = [])
        });
    }

    load(): void {
        this.loading = true;
        this.service.getPaged({
            page: this.page, pageSize: this.pageSize, search: this.search || undefined,
            status: this.status ?? undefined,
            employeeId: this.isReviewer ? undefined : this.myId ?? undefined
        }).subscribe({
            next: (res) => { this.loading = false; this.rows = res.data?.items ?? []; this.total = res.data?.totalCount ?? 0; },
            error: () => { this.loading = false; this.rows = []; this.total = 0; }
        });
    }
    reload(): void { this.page = 1; this.load(); }
    onSearch(value: string): void { this.search = value; this.reload(); }
    onPage(e: { page: number; pageSize: number }): void { this.page = e.page; this.pageSize = e.pageSize; this.load(); }
    isOwn(r: LeaveRequest): boolean { return r.employeeData?.id === this.myId; }
    edit(r: LeaveRequest): void { this.router.navigate(['/leave', r.id, 'edit']); }

    act(r: LeaveRequest, action: 'approve' | 'reject' | 'cancel'): void {
        const note = action === 'cancel' && r.status === 'Approved' ? ' The leave days will be returned to the balance.' : '';
        this.ui.confirm(`${action[0].toUpperCase()}${action.slice(1)} leave`, `Are you sure you want to ${action} this leave request?${note}`)
            .pipe(filter(Boolean), switchMap(() => this.service[action](r.id)))
            .subscribe({
                next: (res) => { this.ui.success(res.message); this.load(); this.loadBalances(); },
                error: (e) => this.ui.error(e.message)
            });
    }
}