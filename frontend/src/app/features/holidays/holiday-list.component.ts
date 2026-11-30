import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Holiday } from '../../core/models/holiday.model';
import { UiService } from '../../core/services/ui.service';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { HolidayService } from './holiday.service';

@Component({
    selector: 'app-holiday-list',
    standalone: true,
    imports: [RouterLink, MatButtonModule, MatIconModule, PageHeaderComponent, DataTableComponent],
    template: `
    <app-page-header title="Holidays">
      <a mat-flat-button color="primary" routerLink="/holidays/new"><mat-icon>add</mat-icon> Add Holiday</a>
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
export class HolidayListComponent implements OnInit {
    private readonly service = inject(HolidayService);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    rows: Holiday[] = [];
    total = 0; page = 1; pageSize = 10; search = ''; loading = false;

    readonly columns: TableColumn<Holiday>[] = [
        { key: 'en', label: 'Name (EN)', value: (r) => r.nameEnglish },
        { key: 'ar', label: 'Name (AR)', value: (r) => r.nameArabic },
        { key: 'from', label: 'From', value: (r) => r.startDate.substring(0, 10) },
        { key: 'to', label: 'To', value: (r) => r.endDate.substring(0, 10) },
        { key: 'dept', label: 'Applies to', value: (r) => r.departmentNameEnglish ?? 'All departments' }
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
    edit(r: Holiday): void { this.router.navigate(['/holidays', r.id, 'edit']); }
    remove(r: Holiday): void {
        this.ui.confirm('Delete holiday', `Delete ${r.nameEnglish}?`)
            .pipe(filter(Boolean), switchMap(() => this.service.delete(r.id)))
            .subscribe({ next: (res) => { this.ui.success(res.message); this.load(); }, error: (e) => this.ui.error(e.message) });
    }
}