import { Routes } from '@angular/router';
import { ShiftAssignComponent } from './shift-assign.component';
import { ShiftFormComponent } from './shift-form.component';
import { ShiftListComponent } from './shift-list.component';

export const SHIFT_ROUTES: Routes = [
    { path: '', component: ShiftListComponent },
    { path: 'new', component: ShiftFormComponent },
    { path: 'assign', component: ShiftAssignComponent },
    { path: ':id/edit', component: ShiftFormComponent }
];