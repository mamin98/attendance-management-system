import { FormsModule } from '@angular/forms'; import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import {
    ConfirmDialogComponent,
    ConfirmDialogData
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../employee.service';

@Component({
    selector: 'app-employee-list',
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
    templateUrl: './employee-list.component.html',
    styleUrl: './employee-list.component.scss'
})
export class EmployeeListComponent implements OnInit {
    displayedColumns = ['nameEnglish', 'nameArabic', 'email', 'role', 'departments', 'actions'];
    employees: Employee[] = [];
    totalCount = 0;
    page = 1;
    pageSize = 10;
    searchTerm = '';
    loading = false;

    constructor(
        private employeeService: EmployeeService,
        private router: Router,
        private dialog: MatDialog,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.loadEmployees();
    }

    loadEmployees(): void {
        this.loading = true;

        this.employeeService
            .getPaged({ page: this.page, pageSize: this.pageSize, search: this.searchTerm || undefined })
            .subscribe({
                next: (response) => {
                    this.loading = false;
                    if (response.success && response.data) {
                        this.employees = response.data.items;
                        this.totalCount = response.data.totalCount;
                    }
                },
                error: () => {
                    this.loading = false;
                    this.employees = [];
                    this.totalCount = 0;
                }
            });
    }

    onSearchChange(): void {
        this.page = 1;
        this.loadEmployees();
    }

    onPageChange(event: PageEvent): void {
        this.page = event.pageIndex + 1;
        this.pageSize = event.pageSize;
        this.loadEmployees();
    }

    onAdd(): void {
        this.router.navigate(['/employees/new']);
    }

    onEdit(employee: Employee): void {
        this.router.navigate(['/employees', employee.id, 'edit']);
    }

    onDeactivate(employee: Employee): void {
        const data: ConfirmDialogData = {
            title: 'Deactivate Employee',
            message: `Are you sure you want to deactivate ${employee.nameEnglish}?`
        };

        this.dialog
            .open(ConfirmDialogComponent, { data })
            .afterClosed()
            .subscribe((confirmed) => {
                if (!confirmed) return;

                this.employeeService.deactivate(employee.id).subscribe({
                    next: (response) => {
                        this.snackBar.open(response.message, 'Close', { duration: 3000 });
                        this.loadEmployees();
                    },
                    error: (err) => {
                        this.snackBar.open(err.message ?? 'Failed to deactivate employee', 'Close', { duration: 4000 });
                    }
                });
            });
    }
    getDepartmentNames(employee: Employee): string {
        return employee.departments
            ?.map(d => d.nameEnglish)
            .join(', ') || '—';
    }

}