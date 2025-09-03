import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, debounceTime, distinctUntilChanged, startWith, switchMap, catchError, of } from 'rxjs';
import { Store } from '../../../../core/models/store.model';
import { StoreService } from '../../../../core/services/store.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { AuthService } from '../../../../core/services/auth.service';
import { UserRole } from '../../../../core/models/user.model';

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
    MatProgressSpinnerModule,
    MatTooltipModule
  ]
})
export class StoreListComponent implements OnInit, OnDestroy {
  stores: Store[] = [];
  displayedColumns: string[] = ['code', 'name', 'city', 'phone', 'manager', 'status', 'actions'];
  isLoading = false;
  searchControl = new FormControl('');
  
  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;
  
  private destroy$ = new Subject<void>();

  constructor(
    private storeService: StoreService,
    private errorHandler: ErrorHandlerService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.setupSearch();
    this.loadStores();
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
      .subscribe(() => {
        this.currentPage = 1;
        this.loadStores();
      });
  }

  private loadStores(): void {
    this.isLoading = true;
    const searchTerm = this.searchControl.value || '';

    this.storeService.getStores(this.currentPage, this.pageSize, searchTerm)
      .pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          this.errorHandler.handleError('Failed to load stores', error);
          return of({ success: false, data: { data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0, hasNext: false, hasPrev: false } } });
        })
      )
      .subscribe(response => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.stores = response.data.data;
          this.totalItems = response.data.pagination.total;
          this.totalPages = response.data.pagination.totalPages;
        }
      });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadStores();
  }

  onCreateStore(): void {
    this.router.navigate(['/stores/new']);
  }

  onViewStore(store: Store): void {
    this.router.navigate(['/stores', store.id]);
  }

  onEditStore(store: Store): void {
    this.router.navigate(['/stores', store.id, 'edit']);
  }

  onDeleteStore(store: Store): void {
    if (confirm(`Are you sure you want to delete "${store.name}"?`)) {
      this.storeService.deleteStore(store.id)
        .pipe(
          takeUntil(this.destroy$),
          catchError(error => {
            this.errorHandler.handleError('Failed to delete store', error);
            return of({ success: false });
          })
        )
        .subscribe(response => {
          if (response.success) {
            this.errorHandler.showSuccess('Store deleted successfully');
            this.loadStores();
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
}
