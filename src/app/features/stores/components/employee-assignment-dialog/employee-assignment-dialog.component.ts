import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { Store, Employee } from '../../../../core/models/store.model';
import { StoreService } from '../../../../core/services/store.service';
import { ErrorHandlerService } from '../../../../core/services/error-handler.service';

export interface EmployeeAssignmentDialogData {
  stores: Store[];
  employees?: Employee[];
  mode: 'assign' | 'reassign' | 'unassign';
  title?: string;
}

interface EmployeeWithSelection extends Employee {
  selected: boolean;
  currentStoreId?: string;
  currentStoreName?: string;
}

@Component({
  selector: 'app-employee-assignment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatChipsModule,
    MatProgressBarModule,
    MatTabsModule,
    MatCardModule,
    MatDividerModule,
    MatTooltipModule
  ],
  template: `
    <div class="employee-assignment-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>
          <mat-icon class="dialog-icon">{{getDialogIcon()}}</mat-icon>
          {{data.title || getDefaultTitle()}}
        </h2>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content class="dialog-content">
        <mat-tab-group class="assignment-tabs" [(selectedIndex)]="selectedTabIndex">
          
          <!-- Employee Selection Tab -->
          <mat-tab label="Select Employees">
            <ng-template matTabLabel>
              <mat-icon class="tab-icon">people</mat-icon>
              Employees ({{getSelectedCount()}})
            </ng-template>
            
            <div class="tab-content">
              <!-- Search and Filter Controls -->
              <div class="controls-section">
                <mat-form-field appearance="outline" class="search-field">
                  <mat-label>Search employees...</mat-label>
                  <input matInput [(ngModel)]="searchText" (ngModelChange)="filterEmployees()" placeholder="Name, position, department">
                  <mat-icon matSuffix>search</mat-icon>
                </mat-form-field>

                <div class="filter-chips">
                  <mat-chip-set>
                    <mat-chip *ngFor="let dept of availableDepartments" 
                             [class.selected]="selectedDepartments.has(dept)"
                             (click)="toggleDepartmentFilter(dept)">
                      {{dept}}
                    </mat-chip>
                  </mat-chip-set>
                </div>

                <div class="bulk-actions">
                  <button mat-button (click)="selectAll()" [disabled]="isProcessing">
                    <mat-icon>select_all</mat-icon>
                    Select All
                  </button>
                  <button mat-button (click)="selectNone()" [disabled]="isProcessing">
                    <mat-icon>deselect</mat-icon>
                    Clear All
                  </button>
                </div>
              </div>

              <!-- Employee List -->
              <div class="employee-list" *ngIf="filteredEmployees.length > 0">
                <mat-card *ngFor="let employee of filteredEmployees; trackBy: trackByEmployeeId" 
                         class="employee-card"
                         [class.selected]="employee.selected">
                  <mat-card-content>
                    <div class="employee-info">
                      <mat-checkbox 
                        [(ngModel)]="employee.selected"
                        (change)="onEmployeeSelectionChange()"
                        [disabled]="isProcessing">
                      </mat-checkbox>
                      
                      <div class="employee-details">
                        <div class="employee-name">
                          <strong>Employee #{{employee.id.substring(0, 8)}}</strong>
                          <mat-chip class="position-chip" [color]="getPositionColor(employee.position)">
                            {{employee.position}}
                          </mat-chip>
                        </div>
                        
                        <div class="employee-meta">
                          <span class="department">
                            <mat-icon class="meta-icon">business</mat-icon>
                            {{employee.department}}
                          </span>
                          
                          <span class="current-store" *ngIf="employee.currentStoreName">
                            <mat-icon class="meta-icon">store</mat-icon>
                            {{employee.currentStoreName}}
                          </span>
                          
                          <span class="hire-date">
                            <mat-icon class="meta-icon">calendar_today</mat-icon>
                            {{formatDate(employee.hireDate)}}
                          </span>
                        </div>
                      </div>
                      
                      <div class="employee-status">
                        <mat-chip [color]="employee.isActive ? 'primary' : 'warn'" selected>
                          <mat-icon>{{employee.isActive ? 'check_circle' : 'cancel'}}</mat-icon>
                          {{employee.isActive ? 'Active' : 'Inactive'}}
                        </mat-chip>
                      </div>
                    </div>
                  </mat-card-content>
                </mat-card>
              </div>

              <!-- Empty State -->
              <div class="empty-state" *ngIf="filteredEmployees.length === 0">
                <mat-icon class="empty-icon">search_off</mat-icon>
                <h3>No employees found</h3>
                <p>Try adjusting your search or filter criteria</p>
              </div>
            </div>
          </mat-tab>

          <!-- Store Assignment Tab -->
          <mat-tab label="Assign to Stores" [disabled]="getSelectedCount() === 0">
            <ng-template matTabLabel>
              <mat-icon class="tab-icon">store</mat-icon>
              Assignment
            </ng-template>
            
            <div class="tab-content">
              <!-- Assignment Summary -->
              <mat-card class="assignment-summary">
                <mat-card-content>
                  <h3>Assignment Summary</h3>
                  <div class="summary-stats">
                    <div class="stat">
                      <mat-icon class="stat-icon">people</mat-icon>
                      <span class="stat-value">{{getSelectedCount()}}</span>
                      <span class="stat-label">Employees Selected</span>
                    </div>
                    <div class="stat">
                      <mat-icon class="stat-icon">store</mat-icon>
                      <span class="stat-value">{{data.stores.length}}</span>
                      <span class="stat-label">Available Stores</span>
                    </div>
                  </div>
                </mat-card-content>
              </mat-card>

              <!-- Store Selection -->
              <div class="store-assignment-section">
                <h4>Select Target Store</h4>
                <mat-form-field appearance="outline" class="store-select">
                  <mat-label>Target Store</mat-label>
                  <mat-select [(ngModel)]="selectedStoreId" (selectionChange)="onStoreSelectionChange()">
                    <mat-option *ngFor="let store of data.stores" [value]="store.id">
                      <div class="store-option">
                        <div class="store-info">
                          <strong>{{store.name}}</strong>
                          <small>{{store.code}} - {{store.address.city}}, {{store.address.state}}</small>
                        </div>
                        <mat-chip [color]="store.isActive ? 'primary' : 'warn'" class="store-status">
                          {{store.isActive ? 'Active' : 'Inactive'}}
                        </mat-chip>
                      </div>
                    </mat-option>
                  </mat-select>
                </mat-form-field>

                <!-- Selected Store Details -->
                <mat-card *ngIf="selectedStore" class="selected-store-card">
                  <mat-card-content>
                    <div class="store-details">
                      <div class="store-header">
                        <h4>{{selectedStore.name}}</h4>
                        <mat-chip [color]="selectedStore.isActive ? 'primary' : 'warn'" selected>
                          {{selectedStore.isActive ? 'Active' : 'Inactive'}}
                        </mat-chip>
                      </div>
                      <div class="store-info-grid">
                        <div class="info-item">
                          <mat-icon>location_on</mat-icon>
                          <span>{{selectedStore.address.street}}, {{selectedStore.address.city}}</span>
                        </div>
                        <div class="info-item">
                          <mat-icon>person</mat-icon>
                          <span>Manager: {{selectedStore.managerId}}</span>
                        </div>
                        <div class="info-item">
                          <mat-icon>group</mat-icon>
                          <span>Current Employees: {{getCurrentEmployeeCount(selectedStore.id)}}</span>
                        </div>
                      </div>
                    </div>
                  </mat-card-content>
                </mat-card>
              </div>

              <!-- Assignment Preview -->
              <div class="assignment-preview" *ngIf="getSelectedCount() > 0 && selectedStoreId">
                <h4>Assignment Preview</h4>
                <mat-card class="preview-card">
                  <mat-card-content>
                    <div class="preview-list">
                      <div class="preview-item" *ngFor="let employee of getSelectedEmployees()">
                        <div class="employee-preview">
                          <mat-icon class="preview-icon">person</mat-icon>
                          <div class="preview-details">
                            <span class="employee-id">Employee #{{employee.id.substring(0, 8)}}</span>
                            <span class="employee-position">{{employee.position}} - {{employee.department}}</span>
                          </div>
                          <mat-icon class="arrow-icon">arrow_forward</mat-icon>
                          <div class="store-preview">
                            <mat-icon class="store-icon">store</mat-icon>
                            <span>{{selectedStore?.name}}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </mat-card-content>
                </mat-card>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>

        <!-- Processing Progress -->
        <div class="processing-section" *ngIf="isProcessing">
          <mat-progress-bar mode="determinate" [value]="processingProgress"></mat-progress-bar>
          <p class="processing-text">{{processingMessage}}</p>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions class="dialog-actions">
        <div class="action-summary">
          <span *ngIf="getSelectedCount() > 0" class="selection-count">
            {{getSelectedCount()}} employee(s) selected
          </span>
        </div>
        
        <div class="action-buttons">
          <button mat-button mat-dialog-close [disabled]="isProcessing">
            Cancel
          </button>
          
          <button mat-button 
                  (click)="previousTab()" 
                  *ngIf="selectedTabIndex > 0"
                  [disabled]="isProcessing">
            <mat-icon>arrow_back</mat-icon>
            Previous
          </button>
          
          <button mat-button 
                  color="primary"
                  (click)="nextTab()" 
                  *ngIf="selectedTabIndex === 0 && getSelectedCount() > 0"
                  [disabled]="isProcessing">
            Next
            <mat-icon>arrow_forward</mat-icon>
          </button>
          
          <button mat-raised-button 
                  color="primary"
                  (click)="executeAssignment()" 
                  *ngIf="selectedTabIndex === 1"
                  [disabled]="!canExecuteAssignment() || isProcessing">
            <mat-icon>{{isProcessing ? '' : 'assignment_ind'}}</mat-icon>
            {{isProcessing ? 'Processing...' : 'Assign Employees'}}
          </button>
        </div>
      </mat-dialog-actions>
    </div>
  `,
  styleUrls: ['./employee-assignment-dialog.component.scss']
})
export class EmployeeAssignmentDialogComponent implements OnInit, OnDestroy {
  allEmployees: EmployeeWithSelection[] = [];
  filteredEmployees: EmployeeWithSelection[] = [];
  
  searchText = '';
  selectedDepartments = new Set<string>();
  availableDepartments: string[] = [];
  
  selectedTabIndex = 0;
  selectedStoreId: string | null = null;
  selectedStore: Store | null = null;
  
  isProcessing = false;
  processingProgress = 0;
  processingMessage = '';
  
  private destroy$ = new Subject<void>();

  constructor(
    public dialogRef: MatDialogRef<EmployeeAssignmentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EmployeeAssignmentDialogData,
    private storeService: StoreService,
    private errorHandler: ErrorHandlerService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadEmployees(): void {
    // Load all available employees
    const mockEmployees: Employee[] = [
      {
        id: 'emp1',
        userId: 'user7',
        storeId: 'store1',
        position: 'Sales Associate',
        department: 'Sales',
        hireDate: new Date('2023-06-01'),
        salary: 35000,
        isActive: true
      },
      {
        id: 'emp2',
        userId: 'user8',
        storeId: 'store1',
        position: 'Cashier',
        department: 'Sales',
        hireDate: new Date('2023-07-15'),
        salary: 32000,
        isActive: true
      },
      {
        id: 'emp3',
        userId: 'user9',
        storeId: 'store2',
        position: 'Department Supervisor',
        department: 'Electronics',
        hireDate: new Date('2023-04-20'),
        salary: 45000,
        isActive: true
      },
      {
        id: 'emp4',
        userId: 'user10',
        storeId: '',
        position: 'Stock Clerk',
        department: 'Inventory',
        hireDate: new Date('2023-08-10'),
        salary: 28000,
        isActive: true
      },
      {
        id: 'emp5',
        userId: 'user11',
        storeId: 'store3',
        position: 'Customer Service Rep',
        department: 'Customer Service',
        hireDate: new Date('2023-05-12'),
        salary: 33000,
        isActive: true
      }
    ];

    this.allEmployees = mockEmployees.map(emp => ({
      ...emp,
      selected: false,
      currentStoreId: emp.storeId,
      currentStoreName: this.getStoreName(emp.storeId)
    }));

    this.availableDepartments = [...new Set(mockEmployees.map(emp => emp.department))];
    this.filterEmployees();
  }

  private getStoreName(storeId: string): string {
    const store = this.data.stores.find(s => s.id === storeId);
    return store ? store.name : 'Unassigned';
  }

  filterEmployees(): void {
    let filtered = [...this.allEmployees];

    // Filter by search text
    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(emp =>
        emp.position.toLowerCase().includes(search) ||
        emp.department.toLowerCase().includes(search) ||
        emp.id.toLowerCase().includes(search)
      );
    }

    // Filter by departments
    if (this.selectedDepartments.size > 0) {
      filtered = filtered.filter(emp => this.selectedDepartments.has(emp.department));
    }

    this.filteredEmployees = filtered;
  }

  toggleDepartmentFilter(department: string): void {
    if (this.selectedDepartments.has(department)) {
      this.selectedDepartments.delete(department);
    } else {
      this.selectedDepartments.add(department);
    }
    this.filterEmployees();
  }

  selectAll(): void {
    this.filteredEmployees.forEach(emp => emp.selected = true);
    this.onEmployeeSelectionChange();
  }

  selectNone(): void {
    this.allEmployees.forEach(emp => emp.selected = false);
    this.onEmployeeSelectionChange();
  }

  onEmployeeSelectionChange(): void {
    // Update filtered list to reflect selection changes
    this.filterEmployees();
  }

  onStoreSelectionChange(): void {
    this.selectedStore = this.data.stores.find(store => store.id === this.selectedStoreId) || null;
  }

  getSelectedCount(): number {
    return this.allEmployees.filter(emp => emp.selected).length;
  }

  getSelectedEmployees(): EmployeeWithSelection[] {
    return this.allEmployees.filter(emp => emp.selected);
  }

  getCurrentEmployeeCount(storeId: string): number {
    return this.allEmployees.filter(emp => emp.currentStoreId === storeId).length;
  }

  canExecuteAssignment(): boolean {
    return this.getSelectedCount() > 0 && !!this.selectedStoreId;
  }

  nextTab(): void {
    if (this.selectedTabIndex < 1) {
      this.selectedTabIndex++;
    }
  }

  previousTab(): void {
    if (this.selectedTabIndex > 0) {
      this.selectedTabIndex--;
    }
  }

  executeAssignment(): void {
    if (!this.canExecuteAssignment()) return;

    this.isProcessing = true;
    this.processingProgress = 0;
    this.processingMessage = 'Starting employee assignment...';

    const selectedEmployees = this.getSelectedEmployees();
    const totalOperations = selectedEmployees.length;

    // Simulate assignment process
    const assignments = selectedEmployees.map((employee, index) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          this.processingProgress = ((index + 1) / totalOperations) * 100;
          this.processingMessage = `Assigning employee ${index + 1} of ${totalOperations}...`;
          
          // Update employee assignment
          employee.currentStoreId = this.selectedStoreId!;
          employee.currentStoreName = this.selectedStore!.name;
          employee.storeId = this.selectedStoreId!;
          
          resolve();
        }, 200 + (index * 100));
      });
    });

    Promise.all(assignments).then(() => {
      this.processingMessage = 'Assignment completed successfully!';
      setTimeout(() => {
        this.dialogRef.close({
          success: true,
          assignedEmployees: selectedEmployees,
          targetStore: this.selectedStore,
          message: `Successfully assigned ${selectedEmployees.length} employee(s) to ${this.selectedStore!.name}`
        });
      }, 1000);
    });
  }

  trackByEmployeeId(index: number, employee: EmployeeWithSelection): string {
    return employee.id;
  }

  getDialogIcon(): string {
    switch (this.data.mode) {
      case 'assign': return 'assignment_ind';
      case 'reassign': return 'swap_horiz';
      case 'unassign': return 'person_remove';
      default: return 'assignment';
    }
  }

  getDefaultTitle(): string {
    switch (this.data.mode) {
      case 'assign': return 'Assign Employees to Store';
      case 'reassign': return 'Reassign Employees';
      case 'unassign': return 'Unassign Employees from Store';
      default: return 'Employee Assignment';
    }
  }

  getPositionColor(position: string): string {
    const colorMap: { [key: string]: string } = {
      'Sales Associate': 'primary',
      'Cashier': 'accent',
      'Department Supervisor': 'warn',
      'Stock Clerk': 'basic',
      'Customer Service Rep': 'primary'
    };
    return colorMap[position] || 'basic';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }
}
