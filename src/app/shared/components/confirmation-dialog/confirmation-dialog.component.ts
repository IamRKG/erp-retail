import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'info';
  details?: string[];
}

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="confirmation-dialog">
      <div class="dialog-header" [class]="'dialog-header-' + data.type">
        <mat-icon class="dialog-icon">
          {{getDialogIcon()}}
        </mat-icon>
        <h2 mat-dialog-title>{{data.title}}</h2>
      </div>
      
      <mat-dialog-content class="dialog-content">
        <p class="dialog-message">{{data.message}}</p>
        <ul class="dialog-details" *ngIf="data.details && data.details.length > 0">
          <li *ngFor="let detail of data.details">{{detail}}</li>
        </ul>
      </mat-dialog-content>
      
      <mat-dialog-actions class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()"
          class="cancel-button">
          {{data.cancelText || 'Cancel'}}
        </button>
        <button 
          mat-raised-button 
          [color]="getConfirmButtonColor()"
          (click)="onConfirm()"
          class="confirm-button">
          <mat-icon>{{getConfirmIcon()}}</mat-icon>
          {{data.confirmText || 'Confirm'}}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirmation-dialog {
      min-width: 400px;
      max-width: 600px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 24px 0;
      
      &.dialog-header-danger {
        color: #d32f2f;
      }
      
      &.dialog-header-warning {
        color: #f57c00;
      }
      
      &.dialog-header-info {
        color: #1976d2;
      }
    }

    .dialog-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .dialog-content {
      padding: 20px 24px;
    }

    .dialog-message {
      margin: 0 0 16px 0;
      line-height: 1.5;
      color: rgba(0, 0, 0, 0.8);
    }

    .dialog-details {
      margin: 16px 0 0 0;
      padding-left: 20px;
      color: rgba(0, 0, 0, 0.6);
      
      li {
        margin-bottom: 4px;
      }
    }

    .dialog-actions {
      padding: 0 24px 20px;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }

    .confirm-button {
      min-width: 100px;
      
      mat-icon {
        margin-right: 8px;
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }

    @media (max-width: 480px) {
      .confirmation-dialog {
        min-width: 300px;
      }

      .dialog-actions {
        flex-direction: column;
        
        .cancel-button,
        .confirm-button {
          width: 100%;
        }
      }
    }
  `]
})
export class ConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmationDialogData
  ) {
    this.data.type = this.data.type || 'warning';
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  getDialogIcon(): string {
    switch (this.data.type) {
      case 'danger': return 'warning';
      case 'warning': return 'help';
      case 'info': return 'info';
      default: return 'help';
    }
  }

  getConfirmIcon(): string {
    switch (this.data.type) {
      case 'danger': return 'delete_forever';
      case 'warning': return 'check';
      case 'info': return 'check';
      default: return 'check';
    }
  }

  getConfirmButtonColor(): string {
    switch (this.data.type) {
      case 'danger': return 'warn';
      case 'warning': return 'accent';
      case 'info': return 'primary';
      default: return 'primary';
    }
  }
}
