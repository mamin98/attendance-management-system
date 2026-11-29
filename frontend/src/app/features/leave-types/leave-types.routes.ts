import { Routes } from '@angular/router';
import { AllocateBalanceComponent } from './allocate-balance.component';
import { LeaveTypeFormComponent } from './leave-type-form.component';
import { LeaveTypeListComponent } from './leave-type-list.component';

export const LEAVE_TYPE_ROUTES: Routes = [
    { path: '', component: LeaveTypeListComponent },
    { path: 'new', component: LeaveTypeFormComponent },
    { path: 'allocate', component: AllocateBalanceComponent },
    { path: ':id/edit', component: LeaveTypeFormComponent }
];