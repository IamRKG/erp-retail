import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil, switchMap, catchError, of } from 'rxjs';
import { Store } from '../../../../core/models/store.model';
import { StoreService } from '../../../../core/services/store.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';
import { EmployeeListComponent } from '../employee-list/employee-list.component';

@Component({
  selector: 'app-store-detail',
  templateUrl: './store-detail.component.html',
  styleUrls: ['./store-detail.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    EmployeeListComponent
  ]
})
export class StoreDetailComponent implements OnInit, OnDestroy {
  store: Store | null = null;
  isLoading = true;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storeService: StoreService,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(
        switchMap(params => {
          const storeId = params['id'];
          return this.storeService.getStore(storeId);
        }),
        takeUntil(this.destroy$),
        catchError(error => {
          this.errorHandler.handleError('Failed to load store details', error);
          return of({ success: false, data: null });
        })
      )
      .subscribe(response => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.store = response.data;
        } else {
          this.router.navigate(['/stores']);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onEdit(): void {
    if (this.store) {
      this.router.navigate(['/stores', this.store.id, 'edit']);
    }
  }

  onBack(): void {
    this.router.navigate(['/stores']);
  }
}
