import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { TokenStorageService } from './core/services/token-storage.service';

interface NavLink {
  path: string;
  label: string;
  icon: string;
}
interface NavGroup {
  title: string;
  roles: string[];
  links: NavLink[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly authService = inject(AuthService);
  readonly tokenStorage = inject(TokenStorageService);

  private readonly groups: NavGroup[] = [
    {
      title: 'My Work',
      roles: ['Employee', 'Manager', 'Admin'],
      links: [
        { path: '/requests', label: 'Requests', icon: 'event_note' },
        { path: '/leave', label: 'Leave', icon: 'beach_access' },
      ],
    },
    {
      title: 'Team',
      roles: ['Manager', 'Admin'],
      links: [
        { path: '/employees', label: 'Employees', icon: 'people' },
        { path: '/departments', label: 'Departments', icon: 'apartment' },
        {
          path: '/attendance/logs',
          label: 'Attendance Logs',
          icon: 'fact_check',
        },
        {
          path: '/attendance/import',
          label: 'Import Excel',
          icon: 'upload_file',
        },
        {
          path: '/attendance/report',
          label: 'Monthly Report',
          icon: 'assessment',
        },
      ],
    },
    {
      title: 'Administration',
      roles: ['Admin'],
      links: [
        { path: '/shifts', label: 'Shifts', icon: 'schedule' },
        {
          path: '/shifts/assign',
          label: 'Assign Shift',
          icon: 'assignment_ind',
        },
        { path: '/policies', label: 'Policies', icon: 'policy' },
        { path: '/holidays', label: 'Holidays', icon: 'celebration' },
        { path: '/leave-types', label: 'Leave Types', icon: 'category' },
        {
          path: '/leave-types/allocate',
          label: 'Leave Balances',
          icon: 'account_balance_wallet',
        },
        {
          path: '/payroll/salary',
          label: 'Salary Structure',
          icon: 'payments',
        },
        { path: '/payroll', label: 'Payroll', icon: 'receipt_long' },
      ],
    },
  ];

  get visibleGroups(): NavGroup[] {
    return this.groups.filter((g) => this.authService.hasRole(...g.roles));
  }

  onLogout(): void {
    this.authService.logout();
  }
}
