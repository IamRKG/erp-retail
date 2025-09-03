import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Store } from '../../../../core/models/store.model';

@Component({
  selector: 'app-store-card',
  templateUrl: './store-card.component.html',
  styleUrls: ['./store-card.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTooltipModule
  ]
})
export class StoreCardComponent {
  @Input() store!: Store;
  @Input() showActions = true;
  @Output() view = new EventEmitter<Store>();
  @Output() edit = new EventEmitter<Store>();
  @Output() delete = new EventEmitter<Store>();

  onView(): void {
    this.view.emit(this.store);
  }

  onEdit(): void {
    this.edit.emit(this.store);
  }

  onDelete(): void {
    this.delete.emit(this.store);
  }

  getStatusColor(): string {
    return this.store.isActive ? 'primary' : 'warn';
  }

  getStatusText(): string {
    return this.store.isActive ? 'Active' : 'Inactive';
  }
}
