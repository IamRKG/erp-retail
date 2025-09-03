import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil, switchMap, catchError, of } from 'rxjs';
import { Store } from '../../../../core/models/store.model';
import { StoreService } from '../../../../core/services/store.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

@Component({
  selector: 'app-store-form',
  templateUrl: './store-form.component.html',
  styleUrls: ['./store-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule
  ]
})
export class StoreFormComponent implements OnInit, OnDestroy {
  storeForm!: FormGroup;
  isEditMode = false;
  isSubmitting = false;
  storeId: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private storeService: StoreService,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit(): void {
    this.createForm();
    this.checkIfEditMode();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): void {
    this.storeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      code: ['', [Validators.required, Validators.minLength(3)]],
      phone: ['', [Validators.required, Validators.pattern(/^\(\d{3}\) \d{3}-\d{4}$/)]],
      email: ['', [Validators.required, Validators.email]],
      address: this.fb.group({
        street: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        zipCode: ['', [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)]],
        country: ['USA', Validators.required]
      }),
      managerId: ['', Validators.required],
      regionId: ['', Validators.required],
      isActive: [true]
    });
  }

  private checkIfEditMode(): void {
    this.route.params
      .pipe(
        switchMap(params => {
          this.storeId = params['id'];
          this.isEditMode = !!this.storeId;
          
          if (this.isEditMode && this.storeId) {
            return this.storeService.getStore(this.storeId);
          }
          return of({ success: true, data: null });
        }),
        takeUntil(this.destroy$),
        catchError(error => {
          this.errorHandler.handleError('Failed to load store for editing', error);
          return of({ success: false, data: null });
        })
      )
      .subscribe(response => {
        if (response.success && response.data) {
          this.populateForm(response.data);
        } else if (this.isEditMode) {
          this.router.navigate(['/stores']);
        }
      });
  }

  private populateForm(store: Store): void {
    this.storeForm.patchValue({
      name: store.name,
      code: store.code,
      phone: store.phone,
      email: store.email,
      address: {
        street: store.address.street,
        city: store.address.city,
        state: store.address.state,
        zipCode: store.address.zipCode,
        country: store.address.country
      },
      managerId: store.managerId,
      regionId: store.regionId,
      isActive: store.isActive
    });
  }

  onSubmit(): void {
    if (this.storeForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.storeForm.value;

      const operation = this.isEditMode && this.storeId
        ? this.storeService.updateStore(this.storeId, formData)
        : this.storeService.createStore(formData);

      operation
        .pipe(
          takeUntil(this.destroy$),
          catchError(error => {
            this.errorHandler.handleError(
              `Failed to ${this.isEditMode ? 'update' : 'create'} store`,
              error
            );
            return of({ success: false });
          })
        )
        .subscribe(response => {
          this.isSubmitting = false;
          if (response.success) {
            this.errorHandler.showSuccess(
              `Store ${this.isEditMode ? 'updated' : 'created'} successfully`
            );
            this.router.navigate(['/stores']);
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/stores']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.storeForm.controls).forEach(key => {
      const control = this.storeForm.get(key);
      control?.markAsTouched();
      
      if (control instanceof FormGroup) {
        Object.keys(control.controls).forEach(nestedKey => {
          control.get(nestedKey)?.markAsTouched();
        });
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.storeForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['minlength']) return `${fieldName} is too short`;
      if (field.errors['email']) return 'Invalid email format';
      if (field.errors['pattern']) return `Invalid ${fieldName} format`;
    }
    return '';
  }

  getAddressFieldError(fieldName: string): string {
    const field = this.storeForm.get(['address', fieldName]);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['pattern']) return `Invalid ${fieldName} format`;
    }
    return '';
  }
}
