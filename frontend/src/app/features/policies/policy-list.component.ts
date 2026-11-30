import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { AttendancePolicy } from '../../core/models/policy.model';
import { UiService } from '../../core/services/ui.service';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AssignPolicyDialogComponent } from './assign-policy-dialog.component';
import { AttendancePolicyService } from './attendance-policy.service';

@Component({
    selector: 'app-policy-list',
    standalone: true,
    imports: [RouterLink, MatButtonModule, MatIconModule, PageHeaderComponent, DataTableComponent],
    template: `
    <app-page-header title="Attendance Policies">
      <a mat-flat-button color="primary" routerLink="/policies/new"><mat-icon>add</mat-icon> Add Policy</a>
    </app-page-header>
    <app-data-table [columns]="columns" [rows]="rows" [totalCount]="total" [page]="page" [pageSize]="pageSize"
      [loading]="loading" (pageChange)="onPage($event)" (searchChange)="onSearch($event)">
      <ng-template #rowActions let-r>
        <div class="row-actions">
          <button mat-icon-button (click)="assign(r)" title="Assign to department"><mat-icon>apartment</mat-icon></button>
          <button mat-icon-button (click)="edit(r)" title="Edit"><mat-icon>edit</mat-icon></button>
          <button mat-icon-button color="warn" (click)="remove(r)" title="Delete"><mat-icon>delete</mat-icon></button>
        </div>
      </ng-template>
    </app-data-table>`
})
export class PolicyListComponent implements OnInit {
    private readonly service = inject(AttendancePolicyService);
    private readonly router = inject(Router);
    private readonly dialog = inject(MatDialog);
    private readonly ui = inject(UiService);
    rows: AttendancePolicy[] = [];
    total = 0; page = 1; pageSize = 10; search = ''; loading = false;

    readonly columns: TableColumn<AttendancePolicy>[] = [
        { key: 'name', label: 'Name', value: (r) => r.name },
        { key: 'late', label: 'Late min / month', value: (r) => r.maxLateMinutesPerMonth },
        { key: 'perm', label: 'Permissions / month', value: (r) => r.maxPermissionsPerMonth },
        { key: 'remote', label: 'Remote days / month', value: (r) => r.maxRemoteDaysPerMonth },
        { key: 'early', label: 'Early leaves / month', value: (r) => r.maxEarlyLeavesPerMonth },
        { key: 'depts', label: 'Departments', value: (r) => r.departmentCount }
    ];

    ngOnInit(): void { this.load(); }
    load(): void {
        this.loading = true;
        this.service.getPaged({ page: this.page, pageSize: this.pageSize, search: this.search || undefined }).subscribe({
            next: (res) => { this.loading = false; this.rows = res.data?.items ?? []; this.total = res.data?.totalCount ?? 0; },
            error: () => { this.loading = false; this.rows = []; this.total = 0; }
        });
    }
    onSearch(value: string): void { this.search = value; this.page = 1; this.load(); }
    onPage(e: { page: number; pageSize: number }): void { this.page = e.page; this.pageSize = e.pageSize; this.load(); }
    edit(r: AttendancePolicy): void { this.router.navigate(['/policies', r.id, 'edit']); }
    assign(r: AttendancePolicy): void {
        this.dialog.open(AssignPolicyDialogComponent, { data: { policy: r }, width: '420px' })
            .afterClosed().subscribe((done) => done && this.load());
    }
    remove(r: AttendancePolicy): void {
        this.ui.confirm('Delete policy', `Delete ${r.name}?`)
            .pipe(filter(Boolean), switchMap(() => this.service.delete(r.id)))
            .subscribe({ next: (res) => { this.ui.success(res.message); this.load(); }, error: (e) => this.ui.error(e.message) });
    }
}