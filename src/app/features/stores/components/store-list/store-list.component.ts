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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { SelectionModel } from '@angular/cdk/collections';
import { Subject, takeUntil, debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { Store } from '../../../../core/models/store.model';
import { StoreService } from '../../../../core/services/store.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { AuthService } from '../../../../core/services/auth.service';
import { UserRole } from '../../../../core/models/user.model';
import { ConfirmationDialogComponent } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { EmployeeAssignmentDialogComponent } from '../employee-assignment-dialog/employee-assignment-dialog.component';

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
    MatTooltipModule,
    MatCheckboxModule,
    MatMenuModule,
    MatDividerModule
  ]
})
export class StoreListComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  
  dataSource = new MatTableDataSource<StoreTableData>([]);
  baseDisplayedColumns: string[] = ['name', 'address', 'manager', 'employeeCount', 'status', 'actions'];
  displayedColumns: string[] = ['name', 'address', 'manager', 'employeeCount', 'status', 'actions'];
  isLoading = false;
  searchControl = new FormControl('');
  selection = new SelectionModel<StoreTableData>(true, []);
  
  // Bulk operations state
  isBulkOperationMode = false;
  bulkOperationInProgress = false;
  
  // Sort state tracking
  currentSortField = '';
  currentSortDirection = '';
  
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

    // Custom sort function for complex data
    this.dataSource.sortingDataAccessor = (data: StoreTableData, sortHeaderId: string) => {
      switch (sortHeaderId) {
        case 'name':
          return data.name.toLowerCase();
        case 'address':
          return data.address.toLowerCase();
        case 'manager':
          return data.manager.toLowerCase();
        case 'employeeCount':
          return data.employeeCount;
        case 'status':
          return data.status;
        default:
          return (data as any)[sortHeaderId];
      }
    };

    // Track sort changes for visual feedback
    this.sort.sortChange.subscribe(sortState => {
      this.currentSortField = sortState.active;
      this.currentSortDirection = sortState.direction;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  canCreateStore(): boolean {
    return this.authService.hasAnyRole([UserRole.ADMIN, UserRole.REGIONAL_MANAGER]);
    //return true; // Temporarily disabled for demo
  }

  canEditStore(): boolean {
    return this.authService.hasAnyRole([UserRole.ADMIN, UserRole.REGIONAL_MANAGER]);
    //return true; // Temporarily disabled for demo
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
    // Map manager IDs to actual names for better display
    const managerNames: { [key: string]: string } = {
      'user2': 'John Manager',
      'user5': 'Lisa Manager',
      'user6': 'David Manager', 
      'user7': 'Emma Rodriguez',
      'user8': 'James Wilson'
    };
    return managerNames[managerId] || `Manager #${managerId.substring(0, 8)}`;
  }

  private getEmployeeCount(storeId: string): number {
    // Generate consistent employee counts based on store ID
    const counts: { [key: string]: number } = {
      'store1': 25,
      'store2': 18,
      'store3': 22,
      'store4': 15,
      'store5': 8
    };
    return counts[storeId] || Math.floor(Math.random() * 30) + 5;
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

  // Sort state helpers
  getSortIcon(column: string): string {
    if (this.currentSortField !== column) return 'swap_vert';
    return this.currentSortDirection === 'asc' ? 'keyboard_arrow_up' : 'keyboard_arrow_down';
  }

  isSorted(column: string): boolean {
    return this.currentSortField === column;
  }

  // Selection and Bulk Operations
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
    
    this.updateBulkOperationMode();
  }

  checkboxLabel(row?: StoreTableData): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.name}`;
  }

  onSelectionChange(): void {
    this.updateBulkOperationMode();
  }

  private updateBulkOperationMode(): void {
    this.isBulkOperationMode = this.selection.selected.length > 0;
    this.updateDisplayedColumns();
  }

  toggleBulkMode(): void {
    this.isBulkOperationMode = !this.isBulkOperationMode;
    if (!this.isBulkOperationMode) {
      this.selection.clear();
    }
    this.updateDisplayedColumns();
  }

  private updateDisplayedColumns(): void {
    this.displayedColumns = this.isBulkOperationMode 
      ? ['select', ...this.baseDisplayedColumns]
      : this.baseDisplayedColumns;
  }

  getSelectedCount(): number {
    return this.selection.selected.length;
  }

  // Bulk Operations
  onBulkAssignEmployees(): void {
    if (this.selection.selected.length === 0) return;

    const selectedStores = this.selection.selected.map(item => item.originalStore);
    
    const dialogRef = this.dialog.open(EmployeeAssignmentDialogComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: {
        stores: selectedStores,
        mode: 'assign',
        title: `Assign Employees to ${selectedStores.length} Store(s)`
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.errorHandler.showSuccess(result.message);
        this.loadStores(); // Refresh data
        this.selection.clear();
        this.updateBulkOperationMode();
      }
    });
  }

  onBulkReassignEmployees(): void {
    if (this.selection.selected.length === 0) return;

    const selectedStores = this.selection.selected.map(item => item.originalStore);
    
    const dialogRef = this.dialog.open(EmployeeAssignmentDialogComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: {
        stores: selectedStores,
        mode: 'reassign',
        title: `Reassign Employees from ${selectedStores.length} Store(s)`
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.errorHandler.showSuccess(result.message);
        this.loadStores(); // Refresh data
        this.selection.clear();
        this.updateBulkOperationMode();
      }
    });
  }

  onBulkActivateStores(): void {
    if (this.selection.selected.length === 0) return;

    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '450px',
      data: {
        title: 'Activate Stores',
        message: `Are you sure you want to activate ${this.selection.selected.length} store(s)?`,
        confirmText: 'Activate Stores',
        cancelText: 'Cancel',
        type: 'info',
        details: this.selection.selected.map(store => store.name)
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.executeBulkStatusUpdate(true);
      }
    });
  }

  onBulkDeactivateStores(): void {
    if (this.selection.selected.length === 0) return;

    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '450px',
      data: {
        title: 'Deactivate Stores',
        message: `Are you sure you want to deactivate ${this.selection.selected.length} store(s)?`,
        confirmText: 'Deactivate Stores',
        cancelText: 'Cancel',
        type: 'warning',
        details: this.selection.selected.map(store => store.name)
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.executeBulkStatusUpdate(false);
      }
    });
  }

  onBulkDeleteStores(): void {
    if (this.selection.selected.length === 0) return;

    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '450px',
      data: {
        title: 'Delete Multiple Stores',
        message: `Are you sure you want to permanently delete ${this.selection.selected.length} store(s)?`,
        confirmText: 'Delete All',
        cancelText: 'Cancel',
        type: 'danger',
        details: [
          ...this.selection.selected.map(store => `${store.name} (${store.originalStore.code})`),
          'This action cannot be undone'
        ]
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.executeBulkDelete();
      }
    });
  }

  private executeBulkStatusUpdate(isActive: boolean): void {
    this.bulkOperationInProgress = true;
    const selectedStores = this.selection.selected;
    const totalOperations = selectedStores.length;
    let completedOperations = 0;

    const operations = selectedStores.map(storeData => 
      this.storeService.updateStore(storeData.id, { isActive })
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            completedOperations++;
            if (response.success) {
              // Update local data
              storeData.isActive = isActive;
              storeData.status = isActive ? 'Active' : 'Inactive';
            }
            
            if (completedOperations === totalOperations) {
              this.bulkOperationInProgress = false;
              this.errorHandler.showSuccess(
                `Successfully ${isActive ? 'activated' : 'deactivated'} ${completedOperations} store(s)`
              );
              this.selection.clear();
              this.updateBulkOperationMode();
              this.loadStores(); // Refresh to ensure consistency
            }
          },
          error: (error) => {
            completedOperations++;
            this.errorHandler.handleError(`Failed to update store ${storeData.name}`, error);
            
            if (completedOperations === totalOperations) {
              this.bulkOperationInProgress = false;
            }
          }
        })
    );
  }

  private executeBulkDelete(): void {
    this.bulkOperationInProgress = true;
    const selectedStores = this.selection.selected;
    const totalOperations = selectedStores.length;
    let completedOperations = 0;
    let successfulDeletes = 0;

    selectedStores.forEach(storeData => {
      this.storeService.deleteStore(storeData.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            completedOperations++;
            if (response.success) {
              successfulDeletes++;
            }
            
            if (completedOperations === totalOperations) {
              this.bulkOperationInProgress = false;
              if (successfulDeletes > 0) {
                this.errorHandler.showSuccess(`Successfully deleted ${successfulDeletes} store(s)`);
                this.loadStores(); // Refresh data
              }
              this.selection.clear();
              this.updateBulkOperationMode();
            }
          },
          error: (error) => {
            completedOperations++;
            this.errorHandler.handleError(`Failed to delete store ${storeData.name}`, error);
            
            if (completedOperations === totalOperations) {
              this.bulkOperationInProgress = false;
            }
          }
        });
    });
  }

  // Single store employee assignment
  onAssignEmployees(element: StoreTableData): void {
    const dialogRef = this.dialog.open(EmployeeAssignmentDialogComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: {
        stores: [element.originalStore],
        mode: 'assign',
        title: `Assign Employees to ${element.name}`
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.errorHandler.showSuccess(result.message);
        this.loadStores(); // Refresh data to show updated employee counts
      }
    });
  }
}
