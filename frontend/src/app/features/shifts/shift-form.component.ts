import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { CreateShiftDay, WEEKDAYS } from '../../core/models/shift.model';
import { UiService } from '../../core/services/ui.service';
import { isoToBackendDate, toBackendDate, toTimeInput } from '../../core/utils/date.util';
import { ShiftService } from './shift.service';

@Component({
    selector: 'app-shift-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
        MatDatepickerModule, MatButtonModule, MatDividerModule],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>{{ id ? 'Edit Shift' : 'Add Shift' }}</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <mat-form-field appearance="outline"><mat-label>Name (English)</mat-label><input matInput formControlName="nameEnglish" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Name (Arabic)</mat-label><input matInput formControlName="nameArabic" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Grace period (minutes)</mat-label><input matInput type="number" min="0" max="120" formControlName="gracePeriodMinutes" /></mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Valid from (optional)</mat-label>
              <input matInput [matDatepicker]="vf" formControlName="startDate" />
              <mat-datepicker-toggle matSuffix [for]="vf" /><mat-datepicker #vf />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Valid to (optional)</mat-label>
              <input matInput [matDatepicker]="vt" formControlName="endDate" />
              <mat-datepicker-toggle matSuffix [for]="vt" /><mat-datepicker #vt />
            </mat-form-field>
          </div>
        </form>

        <mat-divider />
        <h3>Weekly schedule</h3>
        <form [formGroup]="schedule" class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>From date</mat-label>
            <input matInput [matDatepicker]="gf" formControlName="from" />
            <mat-datepicker-toggle matSuffix [for]="gf" /><mat-datepicker #gf />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>To date</mat-label>
            <input matInput [matDatepicker]="gt" formControlName="to" />
            <mat-datepicker-toggle matSuffix [for]="gt" /><mat-datepicker #gt />
          </mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Work from</mat-label><input matInput type="time" formControlName="workFrom" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Work to</mat-label><input matInput type="time" formControlName="workTo" /></mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Weekly off days</mat-label>
            <mat-select multiple formControlName="offDays">
              @for (d of weekdays; track d.id) { <mat-option [value]="d.id">{{ d.label }}</mat-option> }
            </mat-select>
          </mat-form-field>
        </form>
        <button mat-stroked-button type="button" (click)="generate()">Generate days</button>

        @if (days.length > 0) {
          <p><strong>{{ days.length }}</strong> days: {{ workingCount }} working, {{ days.length - workingCount }} off.
            @if (days.length > 8) { First 8 shown. }</p>
          <table class="preview">
            <tr><th>Date</th><th>Type</th><th>Hours</th></tr>
            @for (d of days.slice(0, 8); track d.day) {
              <tr><td>{{ d.day }}</td><td>{{ d.isOffDay ? 'Off' : 'Work' }}</td><td>{{ d.details.length ? d.details[0].from + ' – ' + d.details[0].to : '—' }}</td></tr>
            }
          </table>
        }

        <div class="form-actions">
          <button mat-button type="button" (click)="cancel()">Cancel</button>
          <button mat-flat-button color="primary" type="button" (click)="submit()" [disabled]="loading || form.invalid || days.length === 0">
            {{ loading ? 'Saving...' : 'Save shift' }}
          </button>
        </div>
      </mat-card-content>
    </mat-card>`,
    styles: [`
    h3 { margin: 1.25rem 0 .75rem; }
    .preview { border-collapse: collapse; margin-top: .5rem; }
    .preview th, .preview td { padding: 4px 16px 4px 0; text-align: left; }
  `]
})
export class ShiftFormComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(ShiftService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);

    readonly id = this.route.snapshot.paramMap.get('id');
    readonly weekdays = WEEKDAYS;
    days: CreateShiftDay[] = [];
    loading = false;

    readonly form = this.fb.group({
        nameEnglish: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
        nameArabic: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
        gracePeriodMinutes: this.fb.nonNullable.control(15, [Validators.min(0), Validators.max(120)]),
        startDate: this.fb.control<Date | null>(null),
        endDate: this.fb.control<Date | null>(null)
    });

    readonly schedule = this.fb.group({
        from: this.fb.control<Date | null>(null),
        to: this.fb.control<Date | null>(null),
        workFrom: this.fb.nonNullable.control('09:00'),
        workTo: this.fb.nonNullable.control('17:00'),
        offDays: this.fb.nonNullable.control<number[]>([5, 6]) // Friday and Saturday
    });

    get workingCount(): number { return this.days.filter((d) => !d.isOffDay).length; }

    ngOnInit(): void {
        if (!this.id) return;
        this.service.getById(this.id).subscribe((res) => {
            const s = res.data;
            if (!s) return;
            this.form.patchValue({
                nameEnglish: s.nameEnglish, nameArabic: s.nameArabic, gracePeriodMinutes: s.gracePeriodMinutes,
                startDate: s.startDate ? new Date(s.startDate) : null,
                endDate: s.endDate ? new Date(s.endDate) : null
            });
            this.days = s.days.map((d) => ({
                day: isoToBackendDate(d.day),
                isOffDay: d.isOffDay,
                details: d.details.map((x) => ({ from: toTimeInput(x.from), to: toTimeInput(x.to) }))
            }));
        });
    }

    generate(): void {
        const g = this.schedule.getRawValue();
        if (!g.from || !g.to || g.to < g.from || !g.workFrom || !g.workTo) {
            this.ui.error('Choose a valid date range and working hours');
            return;
        }
        if ((g.to.getTime() - g.from.getTime()) / 86400000 > 731) {
            this.ui.error('A schedule can cover at most two years');
            return;
        }
        const days: CreateShiftDay[] = [];
        for (const d = new Date(g.from); d <= g.to; d.setDate(d.getDate() + 1)) {
            const off = g.offDays.includes(d.getDay());
            days.push({ day: toBackendDate(d), isOffDay: off, details: off ? [] : [{ from: g.workFrom, to: g.workTo }] });
        }
        this.days = days;
    }

    submit(): void {
        if (this.form.invalid || this.days.length === 0) return;
        const v = this.form.getRawValue();
        const payload = {
            nameEnglish: v.nameEnglish, nameArabic: v.nameArabic, gracePeriodMinutes: v.gracePeriodMinutes,
            startDate: v.startDate ? toBackendDate(v.startDate) : null,
            endDate: v.endDate ? toBackendDate(v.endDate) : null,
            days: this.days
        };
        this.loading = true;
        const request$ = this.id ? this.service.update(this.id, { id: this.id, ...payload }) : this.service.create(payload);
        request$.subscribe({
            next: (res) => { this.ui.success(res.message); this.router.navigate(['/shifts']); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    cancel(): void { this.router.navigate(['/shifts']); }
}