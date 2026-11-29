import { Routes } from '@angular/router';
import { RequestFormComponent } from './request-form.component';
import { RequestListComponent } from './request-list.component';

export const REQUEST_ROUTES: Routes = [
    { path: '', component: RequestListComponent },
    { path: 'new', component: RequestFormComponent },
    { path: ':id/edit', component: RequestFormComponent }
];