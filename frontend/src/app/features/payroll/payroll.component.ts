import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { filter } from 'rxjs';
import { PayrollRecord } from '../../core/models/payroll.model';
import { UiService } from '../../core/services/ui.service';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { EmployeeSelectComponent } from '../../shared/components/employee-select/employee-select.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PayrollService } from './payroll.service';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

@Component({
    selector: 'app-payroll',
    standalone: true,
    imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTabsModule,
        PageHeaderComponent, DataTableComponent, EmployeeSelectComponent],
    template: `
    <app-page-header title="Payroll" />
    <mat-tab-group>
      <mat-tab label="Generate">
        <div class="toolbar-row tab-body">
          <app-employee-select [control]="employee" [allowNone]="true" />
          <mat-form-field appearance="outline">
            <mat-label>Month</mat-label>
            <mat-select [formControl]="month">
              @for (m of months; track $index) { <mat-option [value]="$index + 1">{{ m }}</mat-option> }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Year</mat-label>
            <input matInput type="number" [formControl]="year" />
          </mat-form-field>
          <div><button mat-flat-button color="primary" (click)="generate()" [disabled]="loading">Generate payslips</button></div>
        </div>
        <p class="hint">Generating again for the same month replaces the earlier payslips. Employees without a salary structure are skipped.</p>
        <app-data-table [columns]="columns" [rows]="generated" [loading]="loading" [searchable]="false" [paged]="false" />
      </mat-tab>

      <mat-tab label="History">
        <div class="tab-body">
          <app-employee-select [control]="historyEmployee" />
          <app-data-table [columns]="columns" [rows]="history" [searchable]="false" [paged]="false" />
        </div>
      </mat-tab>
    </mat-tab-group>`,
    styles: [`.tab-body { padding-top: 1rem; } .hint { color: #666; }`]
})
export class PayrollComponent {
    private readonly service = inject(PayrollService);
    private readonly ui = inject(UiService);

    readonly months = MONTHS;
    readonly employee = new FormControl<string | null>(null);
    readonly month = new FormControl(new Date().getMonth() || 12, { nonNullable: true }); // default: previous month
    readonly year = new FormControl(new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear(), { nonNullable: true });
    readonly historyEmployee = new FormControl<string | null>(null);
    generated: PayrollRecord[] = [];
    history: PayrollRecord[] = [];
    loading = false;

    readonly columns: TableColumn<PayrollRecord>[] = [
        { key: 'employee', label: 'Employee', value: (r) => r.employeeNameEnglish },
        { key: 'period', label: 'Period', value: (r) => `${r.month}/${r.year}` },
        { key: 'base', label: 'Base', value: (r) => r.baseSalary.toFixed(2) },
        { key: 'late', label: 'Late deduction', value: (r) => r.lateDeductionAmount.toFixed(2) },
        { key: 'absence', label: 'Absence deduction', value: (r) => r.absenceDeductionAmount.toFixed(2) },
        { key: 'total', label: 'Total deductions', value: (r) => r.totalDeductions.toFixed(2) },
        { key: 'net', label: 'Net salary', value: (r) => r.netSalary.toFixed(2) }
    ];

    constructor() {
        this.historyEmployee.valueChanges.pipe(filter(Boolean)).subscribe((id) =>
            this.service.getHistory(id).subscribe({
                next: (res) => (this.history = res.data ?? []),
                error: () => (this.history = [])
            }));
    }

    generate(): void {
        const label = `${MONTHS[this.month.value - 1]} ${this.year.value}`;
        this.ui.confirm('Generate payroll', `Generate payslips for ${label}? Existing payslips for this period will be replaced.`)
            .pipe(filter(Boolean))
            .subscribe(() => {
                this.loading = true;
                this.service.generate({ month: this.month.value, year: this.year.value, employeeId: this.employee.value ?? undefined }).subscribe({
                    next: (res) => { this.loading = false; this.generated = res.data ?? []; this.ui.success(res.message); },
                    error: (e) => { this.loading = false; this.generated = []; this.ui.error(e.message); }
                });
            });
    }
}