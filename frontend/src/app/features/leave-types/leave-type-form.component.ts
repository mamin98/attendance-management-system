import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import { UiService } from '../../core/services/ui.service';
import { LeaveTypeService } from './leave-type.service';

@Component({
    selector: 'app-leave-type-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, MatButtonModule],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>{{ id ? 'Edit Leave Type' : 'Add Leave Type' }}</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <mat-form-field appearance="outline"><mat-label>Name (English)</mat-label><input matInput formControlName="nameEnglish" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Name (Arabic)</mat-label><input matInput formControlName="nameArabic" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Default days per year</mat-label><input matInput type="number" min="0" max="365" formControlName="defaultDaysPerYear" /></mat-form-field>
          </div>
          <mat-checkbox formControlName="isPaid">Paid leave</mat-checkbox>
          <mat-checkbox formControlName="requiresApproval">Requires approval</mat-checkbox>
          <div class="form-actions">
            <button mat-button type="button" (click)="cancel()">Cancel</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class LeaveTypeFormComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(LeaveTypeService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    readonly id = this.route.snapshot.paramMap.get('id');
    loading = false;

    readonly form = this.fb.nonNullable.group({
        nameEnglish: ['', [Validators.required, Validators.maxLength(100)]],
        nameArabic: ['', [Validators.required, Validators.maxLength(100)]],
        defaultDaysPerYear: [21, [Validators.required, Validators.min(0), Validators.max(365)]],
        isPaid: [true],
        requiresApproval: [true]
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
            next: (res) => { this.ui.success(res.message); this.router.navigate(['/leave-types']); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    cancel(): void { this.router.navigate(['/leave-types']); }
}