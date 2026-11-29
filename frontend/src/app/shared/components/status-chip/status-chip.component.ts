import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-status-chip',
    standalone: true,
    imports: [NgClass],
    template: `<span class="chip" [ngClass]="status?.toLowerCase()">{{ status }}</span>`,
    styles: [`
    .chip { padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; background: #eef0f2; color: #444; }
    .pending { background: #fff3cd; color: #8a6d00; }
    .approved, .present { background: #d4edda; color: #1e6b32; }
    .rejected, .absent { background: #f8d7da; color: #8a1f2b; }
    .cancelled, .offday, .holiday { background: #e2e3e5; color: #495057; }
  `]
})
export class StatusChipComponent {
    @Input() status: string | null | undefined;
}