import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import { UiService } from '../../core/services/ui.service';
import { toLocalIso, toTimeInput, toTimeSpan } from '../../core/utils/date.util';
import { EmployeeSelectComponent } from '../../shared/components/employee-select/employee-select.component';
import { AttendanceLogService } from './attendance.service';

@Component({
    selector: 'app-log-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatDatepickerModule, MatButtonModule, EmployeeSelectComponent],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>{{ id ? 'Edit Attendance Log' : 'Add Attendance Log' }}</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <app-employee-select [control]="form.controls.employeeId" />
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Date</mat-label>
              <input matInput [matDatepicker]="picker" formControlName="date" />
              <mat-datepicker-toggle matSuffix [for]="picker" /><mat-datepicker #picker />
            </mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Check in</mat-label><input matInput type="time" formControlName="checkIn" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Check out</mat-label><input matInput type="time" formControlName="checkOut" /></mat-form-field>
          </div>
          <div class="form-actions">
            <button mat-button type="button" (click)="cancel()">Cancel</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class LogFormComponent implements OnInit {
    private readonly service = inject(AttendanceLogService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    readonly id = this.route.snapshot.paramMap.get('id');
    loading = false;

    readonly form = new FormGroup({
        employeeId: new FormControl<string | null>(null, Validators.required),
        date: new FormControl<Date | null>(null, Validators.required),
        checkIn: new FormControl('', { nonNullable: true }),
        checkOut: new FormControl('', { nonNullable: true })
    });

    ngOnInit(): void {
        if (!this.id) return;
        // Only the times can change on an existing log
        this.form.controls.employeeId.disable();
        this.form.controls.date.disable();
        this.service.getById(this.id).subscribe((res) => {
            const l = res.data;
            if (!l) return;
            this.form.patchValue({ employeeId: l.employeeId, date: new Date(l.date), checkIn: toTimeInput(l.checkIn), checkOut: toTimeInput(l.checkOut) });
        });
    }

    submit(): void {
        if (this.form.invalid) return;
        const v = this.form.getRawValue();
        if (v.checkIn && v.checkOut && v.checkOut <= v.checkIn) { this.ui.error('Check-out must be after check-in'); return; }
        const times = { checkIn: toTimeSpan(v.checkIn), checkOut: toTimeSpan(v.checkOut) };
        this.loading = true;
        const request$ = this.id
            ? this.service.update(this.id, { id: this.id, ...times })
            : this.service.create({ employeeId: v.employeeId!, date: toLocalIso(v.date!), ...times });
        request$.subscribe({
            next: (res) => { this.ui.success(res.message); this.router.navigate(['/attendance/logs']); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    cancel(): void { this.router.navigate(['/attendance/logs']); }
}