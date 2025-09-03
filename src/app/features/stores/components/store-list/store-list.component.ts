import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil, debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { Store } from '../../../../core/models/store.model';
import { StoreService } from '../../../../core/services/store.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { AuthService } from '../../../../core/services/auth.service';
import { UserRole } from '../../../../core/models/user.model';
import { ConfirmationDialogComponent } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component';

interface StoreTableData {
  id: string;
  name: string;
  address: string;
  manager: string;
  employeeCount: number;
  status: 'Active' | 'Inactive';
  isActive: boolean;
  originalStore: Store;
}

@Component({
  selector: 'app-store-list',
  templateUrl: './store-list.component.html',
  styleUrls: ['./store-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatChipsModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ]
})
export class StoreListComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  
  dataSource = new MatTableDataSource<StoreTableData>([]);
  displayedColumns: string[] = ['name', 'address', 'manager', 'employeeCount', 'status', 'actions'];
  isLoading = false;
  searchControl = new FormControl('');
  
  private destroy$ = new Subject<void>();

  constructor(
    private storeService: StoreService,
    private errorHandler: ErrorHandlerService,
    private authService: AuthService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.setupSearch();
    this.loadStores();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    
    // Custom filter function for complex searching
    this.dataSource.filterPredicate = (data: StoreTableData, filter: string) => {
      const searchText = filter.toLowerCase();
      return data.name.toLowerCase().includes(searchText) ||
             data.address.toLowerCase().includes(searchText) ||
             data.manager.toLowerCase().includes(searchText) ||
             data.status.toLowerCase().includes(searchText);
    };
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  canCreateStore(): boolean {
    return true; // Temporarily disabled for demo
  }

  canEditStore(): boolean {
    return true; // Temporarily disabled for demo
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(
        startWith(''),
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(searchText => {
        this.dataSource.filter = searchText?.trim() || '';
      });
  }

  private loadStores(): void {
    this.isLoading = true;
    
    // Load all stores at once for client-side filtering and sorting
    this.storeService.getStores(1, 1000) // Get a large number to simulate getting all
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success && response.data) {
            const tableData = this.transformToTableData(response.data.data);
            this.dataSource.data = tableData;
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorHandler.handleError('Failed to load stores', error);
        }
      });
  }

  private transformToTableData(stores: Store[]): StoreTableData[] {
    return stores.map(store => ({
      id: store.id,
      name: store.name,
      address: `${store.address.street}, ${store.address.city}, ${store.address.state}`,
      manager: this.getManagerName(store.managerId),
      employeeCount: this.getEmployeeCount(store.id),
      status: store.isActive ? 'Active' : 'Inactive',
      isActive: store.isActive,
      originalStore: store
    }));
  }

  private getManagerName(managerId: string): string {
    // In a real app, you'd fetch the manager details
    // For now, return a formatted ID
    return `Manager #${managerId.substring(0, 8)}`;
  }

  private getEmployeeCount(storeId: string): number {
    // In a real app, you'd fetch employee count from the service
    // For demo, return random count
    return Math.floor(Math.random() * 50) + 5;
  }

  onCreateStore(): void {
    this.router.navigate(['/stores/new']);
  }

  onViewStore(element: StoreTableData): void {
    this.router.navigate(['/stores', element.id]);
  }

  onEditStore(element: StoreTableData): void {
    this.router.navigate(['/stores', element.id, 'edit']);
  }

  onDeleteStore(element: StoreTableData): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '450px',
      data: {
        title: 'Delete Store',
        message: `Are you sure you want to permanently delete "${element.name}"?`,
        confirmText: 'Delete Store',
        cancelText: 'Cancel',
        type: 'danger',
        details: [
          `Store Code: ${element.originalStore.code}`,
          `Address: ${element.address}`,
          `Manager: ${element.manager}`,
          'This action cannot be undone'
        ]
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.storeService.deleteStore(element.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (response) => {
              if (response.success) {
                this.errorHandler.showSuccess('Store deleted successfully');
                this.loadStores(); // Reload the data
              }
            },
            error: (error) => {
              this.errorHandler.handleError('Failed to delete store', error);
            }
          });
      }
    });
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'primary' : 'warn';
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  exportData(): void {
    // Future enhancement: export to CSV/Excel
    this.errorHandler.showInfo('Export functionality coming soon');
  }

  refreshData(): void {
    this.loadStores();
  }

  getActiveStoresCount(): number {
    return this.dataSource.data.filter(store => store.isActive).length;
  }

  getTotalEmployees(): number {
    return this.dataSource.data.reduce((total, store) => total + store.employeeCount, 0);
  }
}
