import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { LeaveType } from '../../core/models/leave.model';
import { TokenStorageService } from '../../core/services/token-storage.service';
import { UiService } from '../../core/services/ui.service';
import { toLocalIso } from '../../core/utils/date.util';
import { LeaveTypeService } from '../leave-types/leave-type.service';
import { LeaveRequestService } from './leave-request.service';

@Component({
    selector: 'app-leave-request-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule, MatButtonModule],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>{{ id ? 'Edit Leave Request' : 'New Leave Request' }}</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Leave type</mat-label>
              <mat-select formControlName="leaveTypeId">
                @for (t of types; track t.id) { <mat-option [value]="t.id">{{ t.nameEnglish }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Start date</mat-label>
              <input matInput [matDatepicker]="start" formControlName="startDate" />
              <mat-datepicker-toggle matSuffix [for]="start" /><mat-datepicker #start />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>End date</mat-label>
              <input matInput [matDatepicker]="end" formControlName="endDate" [min]="form.controls.startDate.value" />
              <mat-datepicker-toggle matSuffix [for]="end" /><mat-datepicker #end />
            </mat-form-field>
          </div>
          @if (days !== null) { <p>Total: <strong>{{ days }}</strong> day(s), counted calendar days including weekends</p> }
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Reason</mat-label>
            <textarea matInput rows="3" maxlength="500" formControlName="reason"></textarea>
          </mat-form-field>
          <div class="form-actions">
            <button mat-button type="button" (click)="cancel()">Cancel</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class LeaveRequestFormComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(LeaveRequestService);
    private readonly leaveTypes = inject(LeaveTypeService);
    private readonly tokens = inject(TokenStorageService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);

    readonly id = this.route.snapshot.paramMap.get('id');
    types: LeaveType[] = [];
    loading = false;

    readonly form = this.fb.group({
        leaveTypeId: this.fb.control<string | null>(null, Validators.required),
        startDate: this.fb.control<Date | null>(null, Validators.required),
        endDate: this.fb.control<Date | null>(null, Validators.required),
        reason: this.fb.nonNullable.control('', Validators.maxLength(500))
    });

    get days(): number | null {
        const { startDate, endDate } = this.form.getRawValue();
        if (!startDate || !endDate || endDate < startDate) return null;
        return Math.round((endDate.getTime() - startDate.getTime()) / 86400000) + 1;
    }

    ngOnInit(): void {
        this.leaveTypes.getAll().subscribe({ next: (r) => (this.types = r.data ?? []), error: () => (this.types = []) });
        if (!this.id) return;
        this.form.controls.leaveTypeId.disable(); // the backend update does not change the type
        this.service.getById(this.id).subscribe((res) => {
            const r = res.data;
            if (!r) return;
            this.form.patchValue({ leaveTypeId: r.leaveTypeId, startDate: new Date(r.startDate), endDate: new Date(r.endDate), reason: r.reason });
        });
    }

    submit(): void {
        if (this.form.invalid) return;
        const v = this.form.getRawValue();
        const base = { startDate: toLocalIso(v.startDate!), endDate: toLocalIso(v.endDate!), reason: v.reason || null };
        this.loading = true;
        const request$ = this.id
            ? this.service.update(this.id, { id: this.id, ...base })
            : this.service.create({ employeeId: this.tokens.getEmployeeId()!, leaveTypeId: v.leaveTypeId!, ...base });
        request$.subscribe({
            next: (res) => { this.ui.success(res.message); this.router.navigate(['/leave']); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    cancel(): void { this.router.navigate(['/leave']); }
}