import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, catchError, of } from 'rxjs';
import { Employee } from '../../../../core/models/store.model';
import { StoreService } from '../../../../core/services/store.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ]
})
export class EmployeeListComponent implements OnInit, OnDestroy {
  @Input() storeId!: string;
  
  employees: Employee[] = [];
  displayedColumns: string[] = ['position', 'department', 'hireDate', 'status', 'actions'];
  isLoading = false;
  
  private destroy$ = new Subject<void>();

  constructor(
    private storeService: StoreService,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit(): void {
    if (this.storeId) {
      this.loadEmployees();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadEmployees(): void {
    this.isLoading = true;
    
    this.storeService.getStoreEmployees(this.storeId)
      .pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          this.errorHandler.handleError('Failed to load employees', error);
          return of({ success: false, data: [] });
        })
      )
      .subscribe(response => {
        this.isLoading = false;
        if (response.success) {
          this.employees = response.data || [];
        }
      });
  }

  onAddEmployee(): void {
    // TODO: Implement add employee functionality
    this.errorHandler.showInfo('Add employee functionality coming soon');
  }

  onEditEmployee(employee: Employee): void {
    // TODO: Implement edit employee functionality
    this.errorHandler.showInfo(`Edit employee ${employee.id} functionality coming soon`);
  }

  onRemoveEmployee(employee: Employee): void {
    if (confirm(`Are you sure you want to remove this employee from the store?`)) {
      this.storeService.removeEmployeeFromStore(this.storeId, employee.id)
        .pipe(
          takeUntil(this.destroy$),
          catchError(error => {
            this.errorHandler.handleError('Failed to remove employee', error);
            return of({ success: false });
          })
        )
        .subscribe(response => {
          if (response.success) {
            this.errorHandler.showSuccess('Employee removed successfully');
            this.loadEmployees();
          }
        });
    }
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'primary' : 'warn';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Active' : 'Inactive';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }
}
