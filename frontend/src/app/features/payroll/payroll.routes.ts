import { Routes } from '@angular/router';
import { PayrollComponent } from './payroll.component';
import { SalaryStructureComponent } from './salary-structure.component';

export const PAYROLL_ROUTES: Routes = [
    { path: '', component: PayrollComponent },
    { path: 'salary', component: SalaryStructureComponent }
];