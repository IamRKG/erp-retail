import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDividerModule } from '@angular/material/divider';
import { Subject, takeUntil, switchMap, catchError, of, debounceTime, map } from 'rxjs';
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
    MatSelectModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatStepperModule,
    MatDividerModule
  ]
})
export class StoreFormComponent implements OnInit, OnDestroy {
  storeForm!: FormGroup;
  basicInfoForm!: FormGroup;
  addressForm!: FormGroup;
  managementForm!: FormGroup;
  
  isEditMode = false;
  isSubmitting = false;
  storeId: string | null = null;
  isLoadingData = false;
  
  // Validation states
  storeCodeChecking = false;
  storeCodeAvailable = true;
  
  // Static data options
  stateOptions = [
    { value: 'AL', label: 'Alabama' },
    { value: 'CA', label: 'California' },
    { value: 'FL', label: 'Florida' },
    { value: 'NY', label: 'New York' },
    { value: 'TX', label: 'Texas' },
    { value: 'WA', label: 'Washington' }
  ];
  
  managerOptions = [
    { value: 'user1', label: 'John Smith - Manager' },
    { value: 'user2', label: 'Sarah Johnson - Manager' },
    { value: 'user3', label: 'Mike Chen - Manager' },
    { value: 'user4', label: 'Lisa Davis - Manager' }
  ];
  
  regionOptions = [
    { value: 'region1', label: 'North Region' },
    { value: 'region2', label: 'South Region' },
    { value: 'region3', label: 'East Region' },
    { value: 'region4', label: 'West Region' }
  ];
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private storeService: StoreService,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit(): void {
    this.createForms();
    this.setupValidation();
    this.checkIfEditMode();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForms(): void {
    // Basic Information Form
    this.basicInfoForm = this.fb.group({
      name: ['', [
        Validators.required, 
        Validators.minLength(2), 
        Validators.maxLength(100),
        this.noWhitespaceValidator
      ]],
      code: ['', [
        Validators.required, 
        Validators.minLength(3), 
        Validators.maxLength(10),
        Validators.pattern(/^[A-Z0-9]+$/),
        this.noWhitespaceValidator
      ], [this.storeCodeAsyncValidator.bind(this)]],
      phone: ['', [
        Validators.required, 
        Validators.pattern(/^\(\d{3}\) \d{3}-\d{4}$/)
      ]],
      email: ['', [
        Validators.required, 
        Validators.email,
        Validators.maxLength(100)
      ]]
    });

    // Address Information Form
    this.addressForm = this.fb.group({
      street: ['', [
        Validators.required, 
        Validators.minLength(5),
        Validators.maxLength(100)
      ]],
      city: ['', [
        Validators.required, 
        Validators.minLength(2),
        Validators.maxLength(50)
      ]],
      state: ['', Validators.required],
      zipCode: ['', [
        Validators.required, 
        Validators.pattern(/^\d{5}(-\d{4})?$/)
      ]],
      country: ['USA', Validators.required]
    });

    // Management Information Form
    this.managementForm = this.fb.group({
      managerId: ['', Validators.required],
      regionId: ['', Validators.required],
      isActive: [true]
    });

    // Main form combining all step forms
    this.storeForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      address: this.addressForm,
      management: this.managementForm
    });
  }

  private setupValidation(): void {
    // Real-time validation for store code
    this.basicInfoForm.get('code')?.valueChanges
      .pipe(
        debounceTime(500),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        // AsyncValidator will handle the checking
      });

    // Format phone number on input
    this.basicInfoForm.get('phone')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        if (value && typeof value === 'string') {
          const formatted = this.formatPhoneNumber(value);
          if (formatted !== value) {
            this.basicInfoForm.get('phone')?.setValue(formatted, { emitEvent: false });
          }
        }
      });
  }

  // Custom Validators
  private noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value && typeof value === 'string' && value.trim().length === 0) {
      return { whitespace: true };
    }
    return null;
  }

  private storeCodeAsyncValidator(control: AbstractControl) {
    if (!control.value || control.value.length < 3) {
      return of(null);
    }

    this.storeCodeChecking = true;
    
    return this.storeService.validateStoreCode(control.value, this.storeId || undefined)
      .pipe(
        map(response => {
          this.storeCodeChecking = false;
          this.storeCodeAvailable = response.data?.isValid || false;
          return response.data?.isValid ? null : { codeExists: true };
        }),
        catchError(() => {
          this.storeCodeChecking = false;
          return of(null);
        })
      );
  }

  private formatPhoneNumber(value: string): string {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as (XXX) XXX-XXXX
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    
    return value;
  }

  private checkIfEditMode(): void {
    this.route.params
      .pipe(
        switchMap(params => {
          this.storeId = params['id'];
          this.isEditMode = !!this.storeId;
          
          if (this.isEditMode && this.storeId) {
            this.isLoadingData = true;
            return this.storeService.getStore(this.storeId);
          }
          return of({ success: true, data: null });
        }),
        takeUntil(this.destroy$),
        catchError(error => {
          this.isLoadingData = false;
          this.errorHandler.handleError('Failed to load store for editing', error);
          return of({ success: false, data: null });
        })
      )
      .subscribe(response => {
        this.isLoadingData = false;
        if (response.success && response.data) {
          this.populateForm(response.data);
        } else if (this.isEditMode) {
          this.router.navigate(['/stores']);
        }
      });
  }

  private populateForm(store: Store): void {
    this.basicInfoForm.patchValue({
      name: store.name,
      code: store.code,
      phone: store.phone,
      email: store.email
    });

    this.addressForm.patchValue({
      street: store.address.street,
      city: store.address.city,
      state: store.address.state,
      zipCode: store.address.zipCode,
      country: store.address.country
    });

    this.managementForm.patchValue({
      managerId: store.managerId,
      regionId: store.regionId,
      isActive: store.isActive
    });
  }

  onSubmit(): void {
    if (this.isFormValid() && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.buildSubmissionData();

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
      this.markAllFormsAsTouched();
    }
  }

  onCancel(): void {
    if (this.hasUnsavedChanges()) {
      const confirmLeave = confirm('You have unsaved changes. Are you sure you want to leave?');
      if (!confirmLeave) {
        return;
      }
    }
    this.router.navigate(['/stores']);
  }

  // Form validation helpers
  isFormValid(): boolean {
    return this.basicInfoForm.valid && 
           this.addressForm.valid && 
           this.managementForm.valid;
  }

  private buildSubmissionData(): any {
    const basicInfo = this.basicInfoForm.value;
    const address = this.addressForm.value;
    const management = this.managementForm.value;

    return {
      name: basicInfo.name.trim(),
      code: basicInfo.code.toUpperCase(),
      phone: basicInfo.phone,
      email: basicInfo.email.toLowerCase(),
      address: {
        street: address.street.trim(),
        city: address.city.trim(),
        state: address.state,
        zipCode: address.zipCode,
        country: address.country
      },
      managerId: management.managerId,
      regionId: management.regionId,
      isActive: management.isActive
    };
  }

  private hasUnsavedChanges(): boolean {
    return this.basicInfoForm.dirty || 
           this.addressForm.dirty || 
           this.managementForm.dirty;
  }

  private markAllFormsAsTouched(): void {
    this.markFormGroupTouched(this.basicInfoForm);
    this.markFormGroupTouched(this.addressForm);
    this.markFormGroupTouched(this.managementForm);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  // Error message helpers
  getFormFieldError(form: FormGroup, fieldName: string): string {
    const field = form.get(fieldName);
    if (field?.errors && field.touched) {
      const errors = field.errors;
      
      if (errors['required']) return `This field is required`;
      if (errors['minlength']) return `Minimum ${errors['minlength'].requiredLength} characters required`;
      if (errors['maxlength']) return `Maximum ${errors['maxlength'].requiredLength} characters allowed`;
      if (errors['email']) return 'Please enter a valid email address';
      if (errors['pattern']) {
        if (fieldName === 'code') return 'Only uppercase letters and numbers allowed';
        if (fieldName === 'phone') return 'Format: (555) 123-4567';
        if (fieldName === 'zipCode') return 'Format: 12345 or 12345-6789';
        return 'Invalid format';
      }
      if (errors['whitespace']) return 'Cannot contain only whitespace';
      if (errors['codeExists']) return 'This store code is already in use';
    }
    return '';
  }

  isFieldInvalid(form: FormGroup, fieldName: string): boolean {
    const field = form.get(fieldName);
    return !!(field?.invalid && field.touched);
  }

  // Step validation helpers
  isBasicInfoValid(): boolean {
    return this.basicInfoForm.valid;
  }

  isAddressValid(): boolean {
    return this.addressForm.valid;
  }

  isManagementValid(): boolean {
    return this.managementForm.valid;
  }

  // Utility methods
  onPhoneInput(event: any): void {
    const input = event.target;
    let value = input.value.replace(/\D/g, '');
    
    if (value.length >= 10) {
      value = value.substring(0, 10);
    }
    
    this.basicInfoForm.get('phone')?.setValue(value);
  }

  onCodeInput(event: any): void {
    const input = event.target;
    const value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    this.basicInfoForm.get('code')?.setValue(value);
  }

  getManagerLabel(managerId: string): string {
    const manager = this.managerOptions.find(m => m.value === managerId);
    return manager ? manager.label : managerId;
  }

  getRegionLabel(regionId: string): string {
    const region = this.regionOptions.find(r => r.value === regionId);
    return region ? region.label : regionId;
  }
}
