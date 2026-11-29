import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { LeaveType } from '../../core/models/leave.model';
import { UiService } from '../../core/services/ui.service';
import { EmployeeSelectComponent } from '../../shared/components/employee-select/employee-select.component';
import { LeaveTypeService } from './leave-type.service';

@Component({
    selector: 'app-allocate-balance',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, EmployeeSelectComponent],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>Allocate Leave Balance</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <app-employee-select [control]="form.controls.employeeId" />
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Leave type</mat-label>
              <mat-select formControlName="leaveTypeId" (selectionChange)="onTypeChange($event.value)">
                @for (t of types; track t.id) { <mat-option [value]="t.id">{{ t.nameEnglish }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Year</mat-label><input matInput type="number" formControlName="year" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Allocated days</mat-label><input matInput type="number" min="0" step="0.5" formControlName="allocatedDays" /></mat-form-field>
          </div>
          <div class="form-actions">
            <button mat-button type="button" (click)="back()">Back</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Allocate' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class AllocateBalanceComponent implements OnInit {
    private readonly service = inject(LeaveTypeService);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    types: LeaveType[] = [];
    loading = false;

    readonly form = new FormGroup({
        employeeId: new FormControl<string | null>(null, Validators.required),
        leaveTypeId: new FormControl<string | null>(null, Validators.required),
        year: new FormControl(new Date().getFullYear(), { nonNullable: true, validators: [Validators.required, Validators.min(2000), Validators.max(2100)] }),
        allocatedDays: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] })
    });

    ngOnInit(): void {
        this.service.getAll().subscribe({ next: (r) => (this.types = r.data ?? []), error: () => (this.types = []) });
    }
    /** Pre-fill the days with the type's yearly default; the admin can still change it */
    onTypeChange(id: string): void {
        const type = this.types.find((t) => t.id === id);
        if (type) this.form.controls.allocatedDays.setValue(type.defaultDaysPerYear);
    }
    submit(): void {
        if (this.form.invalid) return;
        this.loading = true;
        const v = this.form.getRawValue();
        this.service.allocate({ employeeId: v.employeeId!, leaveTypeId: v.leaveTypeId!, year: v.year, allocatedDays: v.allocatedDays }).subscribe({
            next: (res) => { this.loading = false; this.ui.success(res.message); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    back(): void { this.router.navigate(['/leave-types']); }
}