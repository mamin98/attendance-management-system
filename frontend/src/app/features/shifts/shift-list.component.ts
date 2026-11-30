import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Shift } from '../../core/models/shift.model';
import { UiService } from '../../core/services/ui.service';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ShiftService } from './shift.service';

@Component({
    selector: 'app-shift-list',
    standalone: true,
    imports: [RouterLink, MatButtonModule, MatIconModule, PageHeaderComponent, DataTableComponent],
    template: `
    <app-page-header title="Shifts">
      <a mat-stroked-button routerLink="/shifts/assign"><mat-icon>assignment_ind</mat-icon> Assign Shift</a>
      <a mat-flat-button color="primary" routerLink="/shifts/new"><mat-icon>add</mat-icon> Add Shift</a>
    </app-page-header>
    <app-data-table [columns]="columns" [rows]="rows" [totalCount]="total" [page]="page" [pageSize]="pageSize"
      [loading]="loading" (pageChange)="onPage($event)" (searchChange)="onSearch($event)">
      <ng-template #rowActions let-r>
        <div class="row-actions">
          <button mat-icon-button (click)="edit(r)" title="Edit"><mat-icon>edit</mat-icon></button>
          <button mat-icon-button color="warn" (click)="remove(r)" title="Delete"><mat-icon>delete</mat-icon></button>
        </div>
      </ng-template>
    </app-data-table>`
})
export class ShiftListComponent implements OnInit {
    private readonly service = inject(ShiftService);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    rows: Shift[] = [];
    total = 0; page = 1; pageSize = 10; search = ''; loading = false;

    readonly columns: TableColumn<Shift>[] = [
        { key: 'en', label: 'Name (EN)', value: (r) => r.nameEnglish },
        { key: 'ar', label: 'Name (AR)', value: (r) => r.nameArabic },
        { key: 'grace', label: 'Grace (min)', value: (r) => r.gracePeriodMinutes },
        { key: 'period', label: 'Valid period', value: (r) => r.startDate ? `${r.startDate.substring(0, 10)} → ${r.endDate?.substring(0, 10) ?? 'open'}` : null }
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
    edit(r: Shift): void { this.router.navigate(['/shifts', r.id, 'edit']); }
    remove(r: Shift): void {
        this.ui.confirm('Delete shift', `Delete ${r.nameEnglish}?`)
            .pipe(filter(Boolean), switchMap(() => this.service.delete(r.id)))
            .subscribe({ next: (res) => { this.ui.success(res.message); this.load(); }, error: (e) => this.ui.error(e.message) });
    }
}