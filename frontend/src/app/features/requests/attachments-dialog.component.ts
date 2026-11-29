import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Attachment } from '../../core/models/attendance-request.model';
import { UiService } from '../../core/services/ui.service';
import { saveBlob } from '../../core/utils/download.util';
import { AttachmentService } from './attendance-request.service';

const ALLOWED = ['.pdf', '.jpg', '.jpeg', '.png'];
const MAX_BYTES = 5 * 1024 * 1024;

@Component({
    selector: 'app-attachments-dialog',
    standalone: true,
    imports: [DecimalPipe, MatDialogModule, MatButtonModule, MatIconModule],
    template: `
    <h2 mat-dialog-title>Attachments</h2>
    <mat-dialog-content>
      @if (items.length === 0) { <p class="empty">No attachments</p> }
      @for (a of items; track a.id) {
        <div class="att-row">
          <span class="att-name">{{ a.fileName }} <small>({{ a.fileSizeBytes / 1024 | number: '1.0-0' }} KB)</small></span>
          <button mat-icon-button (click)="download(a)" aria-label="Download"><mat-icon>download</mat-icon></button>
          <button mat-icon-button color="warn" (click)="remove(a)" aria-label="Delete"><mat-icon>delete</mat-icon></button>
        </div>
      }
      <input #fileInput type="file" hidden accept=".pdf,.jpg,.jpeg,.png" (change)="onFile($event)" />
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Close</button>
      <button mat-flat-button color="primary" (click)="fileInput.click()">
        <mat-icon>upload</mat-icon> Upload (PDF / JPG / PNG, max 5MB)
      </button>
    </mat-dialog-actions>`,
    styles: [`.att-row { display: flex; align-items: center; gap: .5rem; } .att-name { flex: 1; }`]
})
export class AttachmentsDialogComponent implements OnInit {
    private readonly service = inject(AttachmentService);
    private readonly ui = inject(UiService);
    private readonly data = inject<{ requestId: string }>(MAT_DIALOG_DATA);
    items: Attachment[] = [];

    ngOnInit(): void { this.load(); }

    private load(): void {
        // The API answers 404 when there are none, which is an empty list here
        this.service.getAll(this.data.requestId).subscribe({
            next: (res) => (this.items = res.data ?? []),
            error: () => (this.items = [])
        });
    }

    onFile(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
        if (!ALLOWED.includes(ext)) { this.ui.error('Only PDF, JPG and PNG files are allowed'); return; }
        if (file.size > MAX_BYTES) { this.ui.error('File size cannot exceed 5MB'); return; }
        this.service.upload(this.data.requestId, file).subscribe({
            next: (res) => { this.ui.success(res.message); this.load(); },
            error: (e) => this.ui.error(e.message)
        });
    }

    download(a: Attachment): void {
        this.service.download(this.data.requestId, a.id).subscribe({
            next: (blob) => saveBlob(blob, a.fileName),
            error: (e) => this.ui.error(e.message)
        });
    }

    remove(a: Attachment): void {
        this.ui.confirm('Delete attachment', `Delete ${a.fileName}?`).subscribe((ok) => {
            if (!ok) return;
            this.service.delete(this.data.requestId, a.id).subscribe({
                next: (res) => { this.ui.success(res.message); this.load(); },
                error: (e) => this.ui.error(e.message)
            });
        });
    }
}