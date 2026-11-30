import { Routes } from '@angular/router';
import { LeaveRequestFormComponent } from './leave-request-form.component';
import { LeaveRequestListComponent } from './leave-request-list.component';

export const LEAVE_ROUTES: Routes = [
    { path: '', component: LeaveRequestListComponent },
    { path: 'new', component: LeaveRequestFormComponent },
    { path: ':id/edit', component: LeaveRequestFormComponent }
];