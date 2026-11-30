import { Routes } from '@angular/router';
import { AttendanceImportComponent } from './import.component';
import { LogFormComponent } from './log-form.component';
import { LogListComponent } from './log-list.component';
import { AttendanceReportComponent } from './report.component';

export const ATTENDANCE_ROUTES: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'logs' },
    { path: 'logs', component: LogListComponent },
    { path: 'logs/new', component: LogFormComponent },
    { path: 'logs/:id/edit', component: LogFormComponent },
    { path: 'import', component: AttendanceImportComponent },
    { path: 'report', component: AttendanceReportComponent }
];