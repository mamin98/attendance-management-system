import { Component, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Department } from '../../core/models/department.model';
import { AttendancePolicy } from '../../core/models/policy.model';
import { UiService } from '../../core/services/ui.service';
import { DepartmentService } from '../departments/department.service';
import { AttendancePolicyService } from './attendance-policy.service';

@Component({
    selector: 'app-assign-policy-dialog',
    standalone: true,
    imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatSelectModule],
    template: `
    <h2 mat-dialog-title>Assign "{{ data.policy.name }}" to a department</h2>
    <mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Department</mat-label>
        <mat-select [formControl]="department">
          @for (d of departments; track d.id) { <mat-option [value]="d.id">{{ d.nameEnglish }}</mat-option> }
        </mat-select>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" [disabled]="department.invalid" (click)="assign()">Assign</button>
    </mat-dialog-actions>`
})
export class AssignPolicyDialogComponent implements OnInit {
    private readonly policies = inject(AttendancePolicyService);
    private readonly departmentService = inject(DepartmentService);
    private readonly ref = inject(MatDialogRef<AssignPolicyDialogComponent>);
    private readonly ui = inject(UiService);
    readonly data = inject<{ policy: AttendancePolicy }>(MAT_DIALOG_DATA);
    departments: Department[] = [];
    readonly department = new FormControl<string | null>(null, Validators.required);

    ngOnInit(): void {
        this.departmentService.getPaged({ page: 1, pageSize: 200 }).subscribe({
            next: (r) => (this.departments = r.data?.items ?? []), error: () => (this.departments = [])
        });
    }
    assign(): void {
        this.policies.assignToDepartment(this.department.value!, this.data.policy.id).subscribe({
            next: (res) => { this.ui.success(res.message); this.ref.close(true); },
            error: (e) => this.ui.error(e.message)
        });
    }
}