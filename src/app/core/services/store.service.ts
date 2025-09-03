import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Store, Employee } from '../models/store.model';
import { ApiResponse, PaginatedResponse } from '../models/api-response.model';
import { MockDataService } from './mock-data.service';

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  constructor(private mockDataService: MockDataService) {}

  getStores(page = 1, limit = 10, search?: string): Observable<ApiResponse<PaginatedResponse<Store>>> {
    return of(null).pipe(
      delay(500), // Simulate network delay
      map(() => {
        let stores = this.mockDataService.getStores();
        
        if (search) {
          const searchLower = search.toLowerCase();
          stores = stores.filter(store => 
            store.name.toLowerCase().includes(searchLower) ||
            store.code.toLowerCase().includes(searchLower) ||
            store.address.city.toLowerCase().includes(searchLower)
          );
        }

        const total = stores.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedStores = stores.slice(startIndex, endIndex);

        const response: ApiResponse<PaginatedResponse<Store>> = {
          success: true,
          data: {
            data: paginatedStores,
            pagination: {
              page,
              limit,
              total,
              totalPages: Math.ceil(total / limit),
              hasNext: endIndex < total,
              hasPrev: page > 1
            }
          },
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };

        return response;
      })
    );
  }

  getStore(id: string): Observable<ApiResponse<Store>> {
    return of(null).pipe(
      delay(300),
      map(() => {
        const store = this.mockDataService.getStore(id);
        
        if (!store) {
          throw new Error(`Store with ID ${id} not found`);
        }

        return {
          success: true,
          data: store,
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  createStore(storeData: Omit<Store, 'id' | 'createdAt' | 'updatedAt' | 'employees'>): Observable<ApiResponse<Store>> {
    return of(null).pipe(
      delay(800),
      map(() => {
        // Validate store data
        this.validateStoreData(storeData);

        const store = this.mockDataService.addStore({
          ...storeData,
          employees: []
        });

        return {
          success: true,
          data: store,
          message: 'Store created successfully',
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  updateStore(id: string, updates: Partial<Store>): Observable<ApiResponse<Store>> {
    return of(null).pipe(
      delay(600),
      map(() => {
        const updatedStore = this.mockDataService.updateStore(id, updates);
        
        if (!updatedStore) {
          throw new Error(`Store with ID ${id} not found`);
        }

        return {
          success: true,
          data: updatedStore,
          message: 'Store updated successfully',
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  deleteStore(id: string): Observable<ApiResponse<void>> {
    return of(null).pipe(
      delay(400),
      map(() => {
        const deleted = this.mockDataService.deleteStore(id);
        
        if (!deleted) {
          throw new Error(`Store with ID ${id} not found`);
        }

        return {
          success: true,
          message: 'Store deleted successfully',
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  getStoreEmployees(storeId: string): Observable<ApiResponse<Employee[]>> {
    return of(null).pipe(
      delay(300),
      map(() => {
        const store = this.mockDataService.getStore(storeId);
        
        if (!store) {
          throw new Error(`Store with ID ${storeId} not found`);
        }

        const employees = this.mockDataService.getEmployeesByStore(storeId);

        return {
          success: true,
          data: employees,
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  addEmployeeToStore(storeId: string, employeeData: Omit<Employee, 'id' | 'storeId'>): Observable<ApiResponse<Employee>> {
    return of(null).pipe(
      delay(600),
      map(() => {
        const store = this.mockDataService.getStore(storeId);
        
        if (!store) {
          throw new Error(`Store with ID ${storeId} not found`);
        }

        const employee = this.mockDataService.addEmployee({
          ...employeeData,
          storeId
        });

        return {
          success: true,
          data: employee,
          message: 'Employee added to store successfully',
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  removeEmployeeFromStore(storeId: string, employeeId: string): Observable<ApiResponse<void>> {
    return of(null).pipe(
      delay(400),
      map(() => {
        const deleted = this.mockDataService.deleteEmployee(employeeId);
        
        if (!deleted) {
          throw new Error(`Employee with ID ${employeeId} not found`);
        }

        return {
          success: true,
          message: 'Employee removed from store successfully',
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  validateStoreCode(code: string, excludeStoreId?: string): Observable<ApiResponse<{ isValid: boolean }>> {
    return of(null).pipe(
      delay(200),
      map(() => {
        const stores = this.mockDataService.getStores();
        const existingStore = stores.find(store => 
          store.code === code && store.id !== excludeStoreId
        );

        return {
          success: true,
          data: { isValid: !existingStore },
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        };
      })
    );
  }

  private validateStoreData(storeData: any): void {
    const errors = [];

    if (!storeData.name || storeData.name.trim().length < 2) {
      errors.push({ field: 'name', code: 'MIN_LENGTH', message: 'Store name must be at least 2 characters' });
    }

    if (!storeData.code || storeData.code.trim().length < 3) {
      errors.push({ field: 'code', code: 'MIN_LENGTH', message: 'Store code must be at least 3 characters' });
    }

    if (!storeData.phone || !/^\(\d{3}\) \d{3}-\d{4}$/.test(storeData.phone)) {
      errors.push({ field: 'phone', code: 'INVALID_FORMAT', message: 'Phone must be in format (555) 123-4567' });
    }

    if (!storeData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.email)) {
      errors.push({ field: 'email', code: 'INVALID_FORMAT', message: 'Invalid email format' });
    }

    if (errors.length > 0) {
      const error = new Error('Validation failed');
      (error as any).status = 422;
      (error as any).errors = errors;
      throw error;
    }
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
