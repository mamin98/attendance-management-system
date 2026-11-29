import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../../employees/employee.service';
import { DepartmentService } from '../department.service';

@Component({
    selector: 'app-department-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule
    ],
    templateUrl: './department-form.component.html',
    styleUrl: './department-form.component.scss'
})
export class DepartmentFormComponent implements OnInit {
    isEditMode = false;
    departmentId: string | null = null;
    loading = false;
    managers: Employee[] = [];

    form = this.fb.group({
        nameEnglish: ['', [Validators.required, Validators.maxLength(200)]],
        nameArabic: ['', [Validators.required, Validators.maxLength(200)]],
        managerId: this.fb.control<string | null>(null)
    });

    constructor(
        private fb: FormBuilder,
        private departmentService: DepartmentService,
        private employeeService: EmployeeService,
        private route: ActivatedRoute,
        private router: Router,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.departmentId = this.route.snapshot.paramMap.get('id');
        this.isEditMode = !!this.departmentId;

        this.loadManagers();

        if (this.isEditMode) {
            this.loadDepartment(this.departmentId!);
        }
    }

    private loadManagers(): void {
        // The first 100 employees are enough for a dropdown for now.
        // Replace with a searchable select if a client has more than that.
        this.employeeService.getPaged({ page: 1, pageSize: 100 }).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.managers = response.data.items;
                }
            },
            error: () => (this.managers = [])
        });
    }

    private loadDepartment(id: string): void {
        this.loading = true;
        this.departmentService.getById(id).subscribe({
            next: (response) => {
                this.loading = false;
                if (response.success && response.data) {
                    this.form.patchValue({
                        nameEnglish: response.data.nameEnglish,
                        nameArabic: response.data.nameArabic,
                        managerId: response.data.managerData?.id ?? null
                    });
                }
            },
            error: () => (this.loading = false)
        });
    }

    onSubmit(): void {
        if (this.form.invalid) return;

        this.loading = true;
        const raw = this.form.getRawValue();

        const request$ = this.isEditMode
            ? this.departmentService.update(this.departmentId!, {
                id: this.departmentId!,
                nameEnglish: raw.nameEnglish!,
                nameArabic: raw.nameArabic!,
                managerId: raw.managerId
            })
            : this.departmentService.create({
                nameEnglish: raw.nameEnglish!,
                nameArabic: raw.nameArabic!,
                managerId: raw.managerId
            });

        request$.subscribe({
            next: (response) => {
                this.loading = false;
                this.snackBar.open(response.message, 'Close', { duration: 3000 });
                this.router.navigate(['/departments']);
            },
            error: (err) => {
                this.loading = false;
                this.snackBar.open(err.message ?? 'Save failed', 'Close', { duration: 4000 });
            }
        });
    }

    onCancel(): void {
        this.router.navigate(['/departments']);
    }
}