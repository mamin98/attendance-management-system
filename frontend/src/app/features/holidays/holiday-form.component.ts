import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { Department } from '../../core/models/department.model';
import { UiService } from '../../core/services/ui.service';
import { toBackendDate } from '../../core/utils/date.util';
import { DepartmentService } from '../departments/department.service';
import { HolidayService } from './holiday.service';

@Component({
    selector: 'app-holiday-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule, MatButtonModule],
    template: `
    <mat-card>
      <mat-card-header><mat-card-title>{{ id ? 'Edit Holiday' : 'Add Holiday' }}</mat-card-title></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <mat-form-field appearance="outline"><mat-label>Name (English)</mat-label><input matInput formControlName="nameEnglish" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Name (Arabic)</mat-label><input matInput formControlName="nameArabic" /></mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>From</mat-label>
              <input matInput [matDatepicker]="from" formControlName="startDate" />
              <mat-datepicker-toggle matSuffix [for]="from" /><mat-datepicker #from />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>To</mat-label>
              <input matInput [matDatepicker]="to" formControlName="endDate" [min]="form.controls.startDate.value" />
              <mat-datepicker-toggle matSuffix [for]="to" /><mat-datepicker #to />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Department</mat-label>
              <mat-select formControlName="departmentId">
                <mat-option [value]="null">All departments</mat-option>
                @for (d of departments; track d.id) { <mat-option [value]="d.id">{{ d.nameEnglish }}</mat-option> }
              </mat-select>
            </mat-form-field>
          </div>
          <div class="form-actions">
            <button mat-button type="button" (click)="cancel()">Cancel</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>`
})
export class HolidayFormComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(HolidayService);
    private readonly departmentService = inject(DepartmentService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly ui = inject(UiService);
    readonly id = this.route.snapshot.paramMap.get('id');
    departments: Department[] = [];
    loading = false;

    readonly form = this.fb.group({
        nameEnglish: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
        nameArabic: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
        startDate: this.fb.control<Date | null>(null, Validators.required),
        endDate: this.fb.control<Date | null>(null, Validators.required),
        departmentId: this.fb.control<string | null>(null)
    });

    ngOnInit(): void {
        this.departmentService.getPaged({ page: 1, pageSize: 200 }).subscribe({
            next: (r) => (this.departments = r.data?.items ?? []), error: () => (this.departments = [])
        });
        if (!this.id) return;
        this.service.getById(this.id).subscribe((res) => {
            const h = res.data;
            if (!h) return;
            this.form.patchValue({
                nameEnglish: h.nameEnglish, nameArabic: h.nameArabic,
                startDate: new Date(h.startDate), endDate: new Date(h.endDate), departmentId: h.departmentId
            });
        });
    }

    submit(): void {
        if (this.form.invalid) return;
        const v = this.form.getRawValue();
        const dto = {
            nameEnglish: v.nameEnglish, nameArabic: v.nameArabic,
            startDate: toBackendDate(v.startDate!), endDate: toBackendDate(v.endDate!), departmentId: v.departmentId
        };
        this.loading = true;
        const request$ = this.id ? this.service.update(this.id, { id: this.id, ...dto }) : this.service.create(dto);
        request$.subscribe({
            next: (res) => { this.ui.success(res.message); this.router.navigate(['/holidays']); },
            error: (e) => { this.loading = false; this.ui.error(e.message); }
        });
    }
    cancel(): void { this.router.navigate(['/holidays']); }
}