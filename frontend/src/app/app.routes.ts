import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login/login.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },

  {
    path: 'employees',
    canActivate: [authGuard],
    loadChildren: () => import('./features/employees/employees.routes').then((m) => m.EMPLOYEE_ROUTES)
  },
  {
    path: 'departments',
    canActivate: [authGuard],
    loadChildren: () => import('./features/departments/departments.routes').then((m) => m.DEPARTMENT_ROUTES)
  },

  { path: '', redirectTo: '/employees', pathMatch: 'full' },
  { path: '**', redirectTo: '/employees' }
];



// import { Routes } from '@angular/router';
// import { authGuard } from './core/guards/auth.guard';
// import { roleGuard } from './core/guards/role.guard';
// import { LoginComponent } from './features/auth/login/login.component';
// import { UnauthorizedComponent } from './features/auth/unauthorized.component';

// const reviewers = [authGuard, roleGuard(['Manager', 'Admin'])];
// const admins = [authGuard, roleGuard(['Admin'])];

// export const routes: Routes = [
//   { path: 'login', component: LoginComponent },
//   { path: 'unauthorized', component: UnauthorizedComponent },

//   // Everyone
//   { path: 'requests', canActivate: [authGuard], loadChildren: () => import('./features/requests/requests.routes').then((m) => m.REQUEST_ROUTES) },
//   { path: 'leave', canActivate: [authGuard], loadChildren: () => import('./features/leave/leave.routes').then((m) => m.LEAVE_ROUTES) },

//   // Managers and admins
//   { path: 'employees', canActivate: reviewers, loadChildren: () => import('./features/employees/employees.routes').then((m) => m.EMPLOYEE_ROUTES) },
//   { path: 'departments', canActivate: reviewers, loadChildren: () => import('./features/departments/departments.routes').then((m) => m.DEPARTMENT_ROUTES) },
//   { path: 'attendance', canActivate: reviewers, loadChildren: () => import('./features/attendance/attendance.routes').then((m) => m.ATTENDANCE_ROUTES) },

//   // Admins only
//   { path: 'shifts', canActivate: admins, loadChildren: () => import('./features/shifts/shifts.routes').then((m) => m.SHIFT_ROUTES) },
//   { path: 'policies', canActivate: admins, loadChildren: () => import('./features/policies/policies.routes').then((m) => m.POLICY_ROUTES) },
//   { path: 'holidays', canActivate: admins, loadChildren: () => import('./features/holidays/holidays.routes').then((m) => m.HOLIDAY_ROUTES) },
//   { path: 'leave-types', canActivate: admins, loadChildren: () => import('./features/leave-types/leave-types.routes').then((m) => m.LEAVE_TYPE_ROUTES) },
//   { path: 'payroll', canActivate: admins, loadChildren: () => import('./features/payroll/payroll.routes').then((m) => m.PAYROLL_ROUTES) },

//   { path: '', pathMatch: 'full', redirectTo: '/requests' },
//   { path: '**', redirectTo: '/requests' }
// ];