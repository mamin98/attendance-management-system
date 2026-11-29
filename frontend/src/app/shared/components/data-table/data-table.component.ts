import { NgTemplateOutlet } from '@angular/common';
import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { LoadingSpinnerComponent } from '../loading-spinner/loading-spinner.component';
import { StatusChipComponent } from '../status-chip/status-chip.component';

export interface TableColumn<T> {
    key: string;
    label: string;
    value: (row: T) => unknown;
    type?: 'text' | 'status';
}

@Component({
    selector: 'app-data-table',
    standalone: true,
    imports: [NgTemplateOutlet, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatInputModule,
        MatIconModule, LoadingSpinnerComponent, StatusChipComponent],
    template: `
    @if (searchable) {
      <mat-form-field appearance="outline" class="search-field">
        <mat-label>Search</mat-label>
        <input matInput (input)="onSearch($event)" />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>
    }
    @if (loading) {
      <app-loading-spinner />
    } @else {
      <table mat-table [dataSource]="rows" class="mat-elevation-z2 full-width">
        @for (col of columns; track col.key) {
          <ng-container [matColumnDef]="col.key">
            <th mat-header-cell *matHeaderCellDef>{{ col.label }}</th>
            <td mat-cell *matCellDef="let row">
              @if (col.type === 'status') {
                <app-status-chip [status]="text(col.value(row))" />
              } @else {
                {{ text(col.value(row)) }}
              }
            </td>
          </ng-container>
        }
        @if (rowActions) {
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let row">
              <ng-container *ngTemplateOutlet="rowActions; context: { $implicit: row }" />
            </td>
          </ng-container>
        }
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
      </table>
      @if (rows.length === 0) { <p class="empty">No records found</p> }
      @if (paged) {
        <mat-paginator [length]="totalCount" [pageSize]="pageSize" [pageIndex]="page - 1"
          [pageSizeOptions]="[10, 25, 50]" (page)="onPage($event)" />
      }
    }`
})
export class DataTableComponent<T> {
    @Input({ required: true }) columns: TableColumn<T>[] = [];
    @Input() rows: T[] = [];
    @Input() totalCount = 0;
    @Input() page = 1;
    @Input() pageSize = 10;
    @Input() loading = false;
    @Input() searchable = true;
    @Input() paged = true;
    @Output() pageChange = new EventEmitter<{ page: number; pageSize: number }>();
    @Output() searchChange = new EventEmitter<string>();
    @ContentChild('rowActions') rowActions?: TemplateRef<unknown>;

    private readonly search$ = new Subject<string>();

    constructor() {
        this.search$
            .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
            .subscribe((value) => this.searchChange.emit(value));
    }

    get displayedColumns(): string[] {
        return [...this.columns.map((c) => c.key), ...(this.rowActions ? ['actions'] : [])];
    }
    onSearch(event: Event): void { this.search$.next((event.target as HTMLInputElement).value); }
    onPage(event: PageEvent): void { this.pageChange.emit({ page: event.pageIndex + 1, pageSize: event.pageSize }); }
    text(value: unknown): string {
        return value === null || value === undefined || value === '' ? '—' : String(value);
    }
}