import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import { UiService } from '../../core/services/ui.service';
import { AttendancePolicyService } from './attendance-policy.service';

@Component({
    selector: 'app-policy-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, MatButtonModule],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>{{ id ? 'Edit Policy' : 'Add Policy' }}</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline" class="full-width"><mat-label>Name</mat-label><input matInput formControlName="name" /></mat-form-field>
          <div class="form-grid">
            <mat-form-field appearance="outline"><mat-label>Max late minutes / month</mat-label><input matInput type="number" min="0" formControlName="maxLateMinutesPerMonth" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Max permissions / month</mat-label><input matInput type="number" min="0" formControlName="maxPermissionsPerMonth" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Max remote days / month</mat-label><input matInput type="number" min="0" formControlName="maxRemoteDaysPerMonth" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Max early leaves / month</mat-label><input matInput type="number" min="0" formControlName="maxEarlyLeavesPerMonth" /></mat-form-field>
          </div>
          <mat-checkbox formControlName="requiresManagerApproval">Requires manager approval</mat-checkbox>
          <div class="form-actions">
            <button mat-button type="button" (click)="cancel()">Cancel</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class PolicyFormComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(AttendancePolicyService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    readonly id = this.route.snapshot.paramMap.get('id');
    loading = false;

    readonly form = this.fb.nonNullable.group({
        name: ['', [Validators.required, Validators.maxLength(150)]],
        maxLateMinutesPerMonth: [0, [Validators.required, Validators.min(0)]],
        maxPermissionsPerMonth: [0, [Validators.required, Validators.min(0)]],
        maxRemoteDaysPerMonth: [0, [Validators.required, Validators.min(0)]],
        maxEarlyLeavesPerMonth: [0, [Validators.required, Validators.min(0)]],
        requiresManagerApproval: [false]
    });

    ngOnInit(): void {
        if (this.id) this.service.getById(this.id).subscribe((res) => res.data && this.form.patchValue(res.data));
    }
    submit(): void {
        if (this.form.invalid) return;
        this.loading = true;
        const dto = this.form.getRawValue();
        const request$ = this.id ? this.service.update(this.id, { id: this.id, ...dto }) : this.service.create(dto);
        request$.subscribe({
            next: (res) => { this.ui.success(res.message); this.router.navigate(['/policies']); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    cancel(): void { this.router.navigate(['/policies']); }
}