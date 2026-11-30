import { Routes } from '@angular/router';
import { HolidayFormComponent } from './holiday-form.component';
import { HolidayListComponent } from './holiday-list.component';

export const HOLIDAY_ROUTES: Routes = [
    { path: '', component: HolidayListComponent },
    { path: 'new', component: HolidayFormComponent },
    { path: ':id/edit', component: HolidayFormComponent }
];