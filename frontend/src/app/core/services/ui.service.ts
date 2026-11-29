import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, map } from 'rxjs';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Injectable({ providedIn: 'root' })
export class UiService {
    private readonly dialog = inject(MatDialog);
    private readonly snackBar = inject(MatSnackBar);

    confirm(title: string, message: string): Observable<boolean> {
        return this.dialog
            .open(ConfirmDialogComponent, { data: { title, message } })
            .afterClosed()
            .pipe(map((result) => result === true));
    }
    success(message: string): void { this.snackBar.open(message, 'Close', { duration: 3000 }); }
    error(message: string): void { this.snackBar.open(message, 'Close', { duration: 5000 }); }
}