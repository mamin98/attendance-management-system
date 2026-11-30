import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { EmployeeShift, Shift } from '../../core/models/shift.model';
import { UiService } from '../../core/services/ui.service';
import { toBackendDate } from '../../core/utils/date.util';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { EmployeeSelectComponent } from '../../shared/components/employee-select/employee-select.component';
import { ShiftService } from './shift.service';

@Component({
    selector: 'app-shift-assign',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatSelectModule, MatDatepickerModule,
        MatButtonModule, EmployeeSelectComponent, DataTableComponent],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>Assign Shift to Employee</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <app-employee-select [control]="form.controls.employeeId" />
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Shift</mat-label>
              <mat-select formControlName="shiftId">
                @for (s of shifts; track s.id) { <mat-option [value]="s.id">{{ s.nameEnglish }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Start date</mat-label>
              <input matInput [matDatepicker]="sd" formControlName="startDate" />
              <mat-datepicker-toggle matSuffix [for]="sd" /><mat-datepicker #sd />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>End date (optional)</mat-label>
              <input matInput [matDatepicker]="ed" formControlName="endDate" />
              <mat-datepicker-toggle matSuffix [for]="ed" /><mat-datepicker #ed />
            </mat-form-field>
          </div>
          <p class="hint">Assigning a new shift closes the employee's current shift on the new start date.</p>
          <div class="form-actions">
            <button mat-button type="button" (click)="back()">Back</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Assign' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>

    @if (form.controls.employeeId.value) {
      <h3>Shift history</h3>
      <app-data-table [columns]="columns" [rows]="history" [searchable]="false" [paged]="false" />
    }`,
    styles: [`.hint { color: #666; } h3 { margin-top: 1.5rem; }`]
})
export class ShiftAssignComponent implements OnInit {
    private readonly service = inject(ShiftService);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    shifts: Shift[] = [];
    history: EmployeeShift[] = [];
    loading = false;

    readonly form = new FormGroup({
        employeeId: new FormControl<string | null>(null, Validators.required),
        shiftId: new FormControl<string | null>(null, Validators.required),
        startDate: new FormControl<Date | null>(null, Validators.required),
        endDate: new FormControl<Date | null>(null)
    });

    readonly columns: TableColumn<EmployeeShift>[] = [
        { key: 'en', label: 'Shift (EN)', value: (r) => r.shiftNameEnglish },
        { key: 'ar', label: 'Shift (AR)', value: (r) => r.shiftNameArabic },
        { key: 'from', label: 'From', value: (r) => r.startDate.substring(0, 10) },
        { key: 'to', label: 'To', value: (r) => r.endDate?.substring(0, 10) ?? 'Current' }
    ];

    ngOnInit(): void {
        this.service.getAll().subscribe({ next: (r) => (this.shifts = r.data ?? []), error: () => (this.shifts = []) });
        this.form.controls.employeeId.valueChanges.subscribe((id) => id && this.loadHistory(id));
    }

    private loadHistory(employeeId: string): void {
        this.service.getEmployeeHistory(employeeId).subscribe({
            next: (res) => (this.history = res.data ?? []),
            error: () => (this.history = []) // 404 = no assignments yet
        });
    }

    submit(): void {
        if (this.form.invalid) return;
        const v = this.form.getRawValue();
        this.loading = true;
        this.service.assign({
            employeeId: v.employeeId!, shiftId: v.shiftId!,
            startDate: toBackendDate(v.startDate!), endDate: v.endDate ? toBackendDate(v.endDate) : null
        }).subscribe({
            next: (res) => { this.loading = false; this.ui.success(res.message); this.loadHistory(v.employeeId!); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    back(): void { this.router.navigate(['/shifts']); }
}