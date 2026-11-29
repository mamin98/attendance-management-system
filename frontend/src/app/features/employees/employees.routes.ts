import { Routes } from '@angular/router';
import { EmployeeFormComponent } from './employee-form/employee-form.component';
import { EmployeeListComponent } from './employee-list/employee-list.component';

export const EMPLOYEE_ROUTES: Routes = [
    { path: '', component: EmployeeListComponent },
    { path: 'new', component: EmployeeFormComponent },
    { path: ':id/edit', component: EmployeeFormComponent }
];