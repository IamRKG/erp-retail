import { Injectable } from '@angular/core';
import { Store, Employee, Region, Address } from '../models/store.model';
import { User, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class MockDataService {
  private stores: Store[] = [];
  private employees: Employee[] = [];
  private regions: Region[] = [];
  private users: User[] = [];

  constructor() {
    this.initializeMockData();
  }

  getStores(): Store[] {
    return [...this.stores];
  }

  getStore(id: string): Store | undefined {
    return this.stores.find(store => store.id === id);
  }

  getStoresByRegion(regionId: string): Store[] {
    return this.stores.filter(store => store.regionId === regionId);
  }

  getEmployees(): Employee[] {
    return [...this.employees];
  }

  getEmployeesByStore(storeId: string): Employee[] {
    return this.employees.filter(emp => emp.storeId === storeId);
  }

  getRegions(): Region[] {
    return [...this.regions];
  }

  getUsers(): User[] {
    return [...this.users];
  }

  addStore(store: Omit<Store, 'id' | 'createdAt' | 'updatedAt'>): Store {
    const newStore: Store = {
      ...store,
      id: this.generateId('store'),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.stores.push(newStore);
    return newStore;
  }

  updateStore(id: string, updates: Partial<Store>): Store | null {
    const index = this.stores.findIndex(store => store.id === id);
    if (index === -1) return null;
    
    this.stores[index] = {
      ...this.stores[index],
      ...updates,
      updatedAt: new Date()
    };
    return this.stores[index];
  }

  deleteStore(id: string): boolean {
    const index = this.stores.findIndex(store => store.id === id);
    if (index === -1) return false;
    
    this.stores.splice(index, 1);
    return true;
  }

  addEmployee(employee: Omit<Employee, 'id'>): Employee {
    const newEmployee: Employee = {
      ...employee,
      id: this.generateId('emp')
    };
    this.employees.push(newEmployee);
    return newEmployee;
  }

  updateEmployee(id: string, updates: Partial<Employee>): Employee | null {
    const index = this.employees.findIndex(emp => emp.id === id);
    if (index === -1) return null;
    
    this.employees[index] = { ...this.employees[index], ...updates };
    return this.employees[index];
  }

  deleteEmployee(id: string): boolean {
    const index = this.employees.findIndex(emp => emp.id === id);
    if (index === -1) return false;
    
    this.employees.splice(index, 1);
    return true;
  }

  private initializeMockData(): void {
    // Initialize regions
    this.regions = [
      {
        id: 'region1',
        name: 'North Region',
        code: 'NORTH',
        managerId: 'user3',
        stores: [],
        isActive: true
      },
      {
        id: 'region2',
        name: 'South Region',
        code: 'SOUTH',
        managerId: 'user4',
        stores: [],
        isActive: true
      },
      {
        id: 'region3',
        name: 'West Region',
        code: 'WEST',
        managerId: 'user9',
        stores: [],
        isActive: true
      }
    ];

    // Initialize stores with more comprehensive data
    this.stores = [
      {
        id: 'store1',
        name: 'Downtown Flagship Store',
        code: 'DT001',
        address: this.createAddress('123 Main Street', 'New York', 'NY', '10001'),
        phone: '(555) 123-4567',
        email: 'downtown@retailerp.com',
        managerId: 'user2',
        regionId: 'region1',
        isActive: true,
        openingHours: this.createOpeningHours(),
        employees: [],
        createdAt: new Date('2023-01-15'),
        updatedAt: new Date()
      },
      {
        id: 'store2',
        name: 'Westfield Mall Store',
        code: 'WM002',
        address: this.createAddress('456 Mall Boulevard', 'Los Angeles', 'CA', '90210'),
        phone: '(555) 987-6543',
        email: 'westfield@retailerp.com',
        managerId: 'user5',
        regionId: 'region2',
        isActive: true,
        openingHours: this.createOpeningHours(),
        employees: [],
        createdAt: new Date('2023-02-20'),
        updatedAt: new Date()
      },
      {
        id: 'store3',
        name: 'Suburban Plaza Store',
        code: 'SP003',
        address: this.createAddress('789 Oak Avenue', 'Chicago', 'IL', '60601'),
        phone: '(555) 456-7890',
        email: 'suburban@retailerp.com',
        managerId: 'user6',
        regionId: 'region1',
        isActive: true,
        openingHours: this.createOpeningHours(),
        employees: [],
        createdAt: new Date('2023-03-10'),
        updatedAt: new Date()
      },
      {
        id: 'store4',
        name: 'Metro Center Store',
        code: 'MC004',
        address: this.createAddress('321 Business District', 'Miami', 'FL', '33101'),
        phone: '(555) 321-9876',
        email: 'metro@retailerp.com',
        managerId: 'user7',
        regionId: 'region2',
        isActive: true,
        openingHours: this.createOpeningHours(),
        employees: [],
        createdAt: new Date('2023-04-05'),
        updatedAt: new Date()
      },
      {
        id: 'store5',
        name: 'Riverside Outlet',
        code: 'RO005',
        address: this.createAddress('654 Riverside Drive', 'Seattle', 'WA', '98101'),
        phone: '(555) 654-3210',
        email: 'riverside@retailerp.com',
        managerId: 'user8',
        regionId: 'region3',
        isActive: false,
        openingHours: this.createOpeningHours(),
        employees: [],
        createdAt: new Date('2023-05-18'),
        updatedAt: new Date()
      }
    ];

    // Initialize users
    this.users = [
      {
        id: 'user1',
        email: 'admin@erp.com',
        firstName: 'Admin',
        lastName: 'User',
        role: UserRole.ADMIN,
        isActive: true,
        createdAt: new Date('2023-01-01')
      },
      {
        id: 'user2',
        email: 'manager@erp.com',
        firstName: 'John',
        lastName: 'Manager',
        role: UserRole.STORE_MANAGER,
        storeId: 'store1',
        isActive: true,
        createdAt: new Date('2023-01-10')
      },
      {
        id: 'user3',
        email: 'regional@erp.com',
        firstName: 'Sarah',
        lastName: 'Regional',
        role: UserRole.REGIONAL_MANAGER,
        isActive: true,
        createdAt: new Date('2023-01-05')
      },
      {
        id: 'user4',
        email: 'regional2@erp.com',
        firstName: 'Mike',
        lastName: 'Regional',
        role: UserRole.REGIONAL_MANAGER,
        isActive: true,
        createdAt: new Date('2023-01-05')
      },
      {
        id: 'user5',
        email: 'manager2@erp.com',
        firstName: 'Lisa',
        lastName: 'Manager',
        role: UserRole.STORE_MANAGER,
        storeId: 'store2',
        isActive: true,
        createdAt: new Date('2023-02-15')
      },
      {
        id: 'user6',
        email: 'manager3@erp.com',
        firstName: 'David',
        lastName: 'Manager',
        role: UserRole.STORE_MANAGER,
        storeId: 'store3',
        isActive: true,
        createdAt: new Date('2023-03-05')
      },
      {
        id: 'user7',
        email: 'manager4@erp.com',
        firstName: 'Emma',
        lastName: 'Rodriguez',
        role: UserRole.STORE_MANAGER,
        storeId: 'store4',
        isActive: true,
        createdAt: new Date('2023-04-01')
      },
      {
        id: 'user8',
        email: 'manager5@erp.com',
        firstName: 'James',
        lastName: 'Wilson',
        role: UserRole.STORE_MANAGER,
        storeId: 'store5',
        isActive: true,
        createdAt: new Date('2023-05-10')
      },
      {
        id: 'user9',
        email: 'regional3@erp.com',
        firstName: 'Anna',
        lastName: 'Chen',
        role: UserRole.REGIONAL_MANAGER,
        isActive: true,
        createdAt: new Date('2023-01-03')
      }
    ];

    // Initialize employees
    this.employees = [
      {
        id: 'emp1',
        userId: 'user7',
        storeId: 'store1',
        position: 'Sales Associate',
        department: 'Sales',
        hireDate: new Date('2023-06-01'),
        salary: 35000,
        isActive: true,
        schedule: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' }
        ]
      },
      {
        id: 'emp2',
        userId: 'user8',
        storeId: 'store1',
        position: 'Cashier',
        department: 'Sales',
        hireDate: new Date('2023-07-15'),
        salary: 32000,
        isActive: true,
        schedule: [
          { dayOfWeek: 1, startTime: '13:00', endTime: '21:00' },
          { dayOfWeek: 2, startTime: '13:00', endTime: '21:00' },
          { dayOfWeek: 3, startTime: '13:00', endTime: '21:00' },
          { dayOfWeek: 6, startTime: '10:00', endTime: '18:00' },
          { dayOfWeek: 0, startTime: '12:00', endTime: '18:00' }
        ]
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
      }
    ];
  }

  private createAddress(street: string, city: string, state: string, zipCode: string): Address {
    return {
      street,
      city,
      state,
      zipCode,
      country: 'USA',
      coordinates: {
        latitude: 40.7128 + Math.random() * 10,
        longitude: -74.0060 + Math.random() * 10
      }
    };
  }

  private createOpeningHours() {
    return {
      'monday': { open: '09:00', close: '21:00', isClosed: false },
      'tuesday': { open: '09:00', close: '21:00', isClosed: false },
      'wednesday': { open: '09:00', close: '21:00', isClosed: false },
      'thursday': { open: '09:00', close: '21:00', isClosed: false },
      'friday': { open: '09:00', close: '22:00', isClosed: false },
      'saturday': { open: '09:00', close: '22:00', isClosed: false },
      'sunday': { open: '11:00', close: '19:00', isClosed: false }
    };
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
