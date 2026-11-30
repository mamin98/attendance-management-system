import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink, MatButtonModule],
  template: ` <div style="text-align: center; padding: 4rem 1rem">
    <h1>No access</h1>
    <p>Your role does not allow you to open this page.</p>
    <a mat-flat-button color="primary" routerLink="/requests"
      >Back to my requests</a
    >
  </div>`,
})
export class UnauthorizedComponent {}
