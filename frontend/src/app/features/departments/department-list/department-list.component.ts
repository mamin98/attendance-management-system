import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { Department } from '../../../core/models/department.model';
import {
  ConfirmDialogComponent,
  ConfirmDialogData
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { DepartmentService } from '../department.service';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatDialogModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './department-list.component.html',
  styleUrl: './department-list.component.scss'
})
export class DepartmentListComponent implements OnInit {
  displayedColumns = ['nameEnglish', 'nameArabic', 'manager', 'employeeCount', 'actions'];
  departments: Department[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 10;
  searchTerm = '';
  loading = false;

  constructor(
    private departmentService: DepartmentService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.loading = true;

    this.departmentService
      .getPaged({ page: this.page, pageSize: this.pageSize, search: this.searchTerm || undefined })
      .subscribe({
        next: (response) => {
          this.loading = false;
          if (response.success && response.data) {
            this.departments = response.data.items;
            this.totalCount = response.data.totalCount;
          }
        },
        error: () => {
          // The API returns 404 when nothing matches, so treat it as an empty list
          this.loading = false;
          this.departments = [];
          this.totalCount = 0;
        }
      });
  }

  managerName(department: Department): string {
    return department.managerData?.nameEnglish ?? '—';
  }

  onSearchChange(): void {
    this.page = 1;
    this.loadDepartments();
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadDepartments();
  }

  onAdd(): void {
    this.router.navigate(['/departments/new']);
  }

  onEdit(department: Department): void {
    this.router.navigate(['/departments', department.id, 'edit']);
  }

  onDelete(department: Department): void {
    const data: ConfirmDialogData = {
      title: 'Delete Department',
      message: `Are you sure you want to delete ${department.nameEnglish}?`
    };

    this.dialog
      .open(ConfirmDialogComponent, { data })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.departmentService.delete(department.id).subscribe({
          next: (response) => {
            this.snackBar.open(response.message, 'Close', { duration: 3000 });
            this.loadDepartments();
          },
          error: (err) => {
            this.snackBar.open(err.message ?? 'Failed to delete department', 'Close', { duration: 4000 });
          }
        });
      });
  }
}