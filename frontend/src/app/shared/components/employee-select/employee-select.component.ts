import { Component, Input, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeService } from '../../../features/employees/employee.service';

@Component({
    selector: 'app-employee-select',
    standalone: true,
    imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
    template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label }}</mat-label>
      <mat-select [formControl]="control">
        @if (allowNone) { <mat-option [value]="null">All employees</mat-option> }
        @for (e of employees; track e.id) {
          <mat-option [value]="e.id">{{ e.nameEnglish }} ({{ e.email }})</mat-option>
        }
      </mat-select>
      @if (control.hasError('required')) { <mat-error>Required</mat-error> }
    </mat-form-field>`
})
export class EmployeeSelectComponent implements OnInit {
    private readonly employeeService = inject(EmployeeService);
    @Input({ required: true }) control!: FormControl<string | null>;
    @Input() label = 'Employee';
    @Input() allowNone = false;
    employees: Employee[] = [];

    ngOnInit(): void {
        // First 200 employees; switch to a searchable autocomplete if a client has more
        this.employeeService.getPaged({ page: 1, pageSize: 200 }).subscribe({
            next: (res) => (this.employees = res.data?.items ?? []),
            error: () => (this.employees = [])
        });
    }
}