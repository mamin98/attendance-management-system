import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { REQUEST_TYPES, RequestType } from '../../core/models/attendance-request.model';
import { TokenStorageService } from '../../core/services/token-storage.service';
import { UiService } from '../../core/services/ui.service';
import { toLocalIso, toTimeInput, toTimeSpan } from '../../core/utils/date.util';
import { AttendanceRequestService } from './attendance-request.service';

@Component({
    selector: 'app-request-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
        MatDatepickerModule, MatButtonModule],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>{{ id ? 'Edit Request' : 'New Request' }}</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Type</mat-label>
              <mat-select formControlName="requestType">
                @for (t of types; track t.value) { <mat-option [value]="t.value">{{ t.label }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Date</mat-label>
              <input matInput [matDatepicker]="picker" formControlName="requestDate" />
              <mat-datepicker-toggle matSuffix [for]="picker" />
              <mat-datepicker #picker />
            </mat-form-field>
            @if (needsTimes) {
              <mat-form-field appearance="outline">
                <mat-label>From</mat-label>
                <input matInput type="time" formControlName="fromTime" />
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>To</mat-label>
                <input matInput type="time" formControlName="toTime" />
              </mat-form-field>
            }
          </div>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Reason</mat-label>
            <textarea matInput rows="3" formControlName="reason" maxlength="500"></textarea>
          </mat-form-field>
          <div class="form-actions">
            <button mat-button type="button" (click)="cancel()">Cancel</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">
              {{ loading ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class RequestFormComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(AttendanceRequestService);
    private readonly tokens = inject(TokenStorageService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);

    readonly types = REQUEST_TYPES;
    readonly id = this.route.snapshot.paramMap.get('id');
    loading = false;

    readonly form = this.fb.group({
        requestType: this.fb.control<RequestType | null>(null, Validators.required),
        requestDate: this.fb.control<Date | null>(null, Validators.required),
        fromTime: this.fb.nonNullable.control(''),
        toTime: this.fb.nonNullable.control(''),
        reason: this.fb.nonNullable.control('', Validators.maxLength(500))
    });

    /** Remote work is a whole-day request; every other type needs a time range */
    get needsTimes(): boolean {
        const t = this.form.controls.requestType.value;
        return t !== null && t !== RequestType.Remote;
    }

    ngOnInit(): void {
        this.form.controls.requestType.valueChanges.subscribe(() => this.applyTimeRules());
        if (!this.id) return;
        this.service.getById(this.id).subscribe((res) => {
            const r = res.data;
            if (!r) return;
            this.form.patchValue({
                requestType: REQUEST_TYPES.find((t) => t.name === r.requestType)?.value ?? null,
                requestDate: new Date(r.requestDate),
                fromTime: toTimeInput(r.fromTime),
                toTime: toTimeInput(r.toTime),
                reason: r.reason ?? ''
            });
        });
    }

    private applyTimeRules(): void {
        for (const control of [this.form.controls.fromTime, this.form.controls.toTime]) {
            if (this.needsTimes) control.addValidators(Validators.required);
            else control.removeValidators(Validators.required);
            control.updateValueAndValidity({ emitEvent: false });
        }
    }

    submit(): void {
        if (this.form.invalid) return;
        const v = this.form.getRawValue();
        if (this.needsTimes && v.toTime <= v.fromTime) { this.ui.error('End time must be after start time'); return; }

        const payload = {
            requestType: v.requestType!,
            requestDate: toLocalIso(v.requestDate!),
            fromTime: this.needsTimes ? toTimeSpan(v.fromTime) : null,
            toTime: this.needsTimes ? toTimeSpan(v.toTime) : null,
            reason: v.reason || null
        };

        this.loading = true;
        const request$ = this.id
            ? this.service.update(this.id, { id: this.id, ...payload })
            : this.service.create({ employeeId: this.tokens.getEmployeeId()!, ...payload });

        request$.subscribe({
            next: (res) => { this.ui.success(res.message); this.router.navigate(['/requests']); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }

    cancel(): void { this.router.navigate(['/requests']); }
}