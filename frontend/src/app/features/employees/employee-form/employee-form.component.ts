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
import { EmployeeRole } from '../../../core/models/employee.model';
import { EmployeeService } from '../employee.service';

@Component({
    selector: 'app-employee-form',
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
    templateUrl: './employee-form.component.html',
    styleUrl: './employee-form.component.scss'
})
export class EmployeeFormComponent implements OnInit {
    isEditMode = false;
    employeeId: string | null = null;
    loading = false;
    roles = [
        { value: EmployeeRole.Employee, label: 'Employee' },
        { value: EmployeeRole.Manager, label: 'Manager' },
        { value: EmployeeRole.Admin, label: 'Admin' }
    ];

    form = this.fb.group({
        nameEnglish: ['', Validators.required],
        nameArabic: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        role: [EmployeeRole.Employee, Validators.required],
        password: ['', [Validators.minLength(8)]]
    });

    constructor(
        private fb: FormBuilder,
        private employeeService: EmployeeService,
        private route: ActivatedRoute,
        private router: Router,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.employeeId = this.route.snapshot.paramMap.get('id');
        this.isEditMode = !!this.employeeId;

        if (this.isEditMode) {
            this.form.controls.password.clearValidators();
            this.loadEmployee(this.employeeId!);
        } else {
            this.form.controls.password.addValidators([Validators.required, Validators.minLength(8)]);
        }
    }

    loadEmployee(id: string): void {
        this.loading = true;
        this.employeeService.getById(id).subscribe({
            next: (response) => {
                this.loading = false;
                if (response.success && response.data) {
                    this.form.patchValue({
                        nameEnglish: response.data.nameEnglish,
                        nameArabic: response.data.nameArabic,
                        email: response.data.email,
                        role: response.data.role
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
            ? this.employeeService.update(this.employeeId!, {
                id: this.employeeId!,
                nameEnglish: raw.nameEnglish!,
                nameArabic: raw.nameArabic!,
                email: raw.email!,
                role: raw.role!,
                departmentIds: []
            })
            : this.employeeService.create({
                nameEnglish: raw.nameEnglish!,
                nameArabic: raw.nameArabic!,
                email: raw.email!,
                role: raw.role!,
                password: raw.password!,
                departmentIds: []
            });

        request$.subscribe({
            next: (response) => {
                this.loading = false;
                this.snackBar.open(response.message, 'Close', { duration: 3000 });
                this.router.navigate(['/employees']);
            },
            error: (err) => {
                this.loading = false;
                this.snackBar.open(err.message ?? 'Save failed', 'Close', { duration: 4000 });
            }
        });
    }

    onCancel(): void {
        this.router.navigate(['/employees']);
    }
}