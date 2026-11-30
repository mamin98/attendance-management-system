import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UiService } from '../../core/services/ui.service';
import { EmployeeSelectComponent } from '../../shared/components/employee-select/employee-select.component';
import { PayrollService } from './payroll.service';

@Component({
    selector: 'app-salary-structure',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, EmployeeSelectComponent],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>Salary Structure</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <app-employee-select [control]="form.controls.employeeId" />
          <div class="form-grid">
            <mat-form-field appearance="outline"><mat-label>Base salary</mat-label><input matInput type="number" min="0" step="0.01" formControlName="baseSalary" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Deduction per late minute</mat-label><input matInput type="number" min="0" step="0.01" formControlName="lateDeductionPerMinute" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Deduction per absent day</mat-label><input matInput type="number" min="0" step="0.01" formControlName="absenceDeductionPerDay" /></mat-form-field>
          </div>
          <div class="form-actions">
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class SalaryStructureComponent implements OnInit {
    private readonly service = inject(PayrollService);
    private readonly ui = inject(UiService);
    loading = false;

    readonly form = new FormGroup({
        employeeId: new FormControl<string | null>(null, Validators.required),
        baseSalary: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
        lateDeductionPerMinute: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
        absenceDeductionPerDay: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] })
    });

    ngOnInit(): void {
        this.form.controls.employeeId.valueChanges.subscribe((id) => {
            if (!id) return;
            this.service.getSalary(id).subscribe({
                next: (res) => res.data && this.form.patchValue(res.data),
                // 404 = no salary configured yet: start from a blank structure
                error: () => this.form.patchValue({ baseSalary: 0, lateDeductionPerMinute: 0, absenceDeductionPerDay: 0 })
            });
        });
    }

    submit(): void {
        if (this.form.invalid) return;
        const v = this.form.getRawValue();
        this.loading = true;
        this.service.saveSalary({ employeeId: v.employeeId!, baseSalary: v.baseSalary, lateDeductionPerMinute: v.lateDeductionPerMinute, absenceDeductionPerDay: v.absenceDeductionPerDay })
            .subscribe({
                next: (res) => { this.loading = false; this.ui.success(res.message); },
                error: (e) => { this.loading = false; this.ui.error(e.message); }
            });
    }
}