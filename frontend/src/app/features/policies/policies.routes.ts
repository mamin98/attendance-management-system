import { Routes } from '@angular/router';
import { PolicyFormComponent } from './policy-form.component';
import { PolicyListComponent } from './policy-list.component';

export const POLICY_ROUTES: Routes = [
    { path: '', component: PolicyListComponent },
    { path: 'new', component: PolicyFormComponent },
    { path: ':id/edit', component: PolicyFormComponent }
];