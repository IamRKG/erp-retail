export interface Store {
  id: string;
  name: string;
  code: string;
  address: Address;
  phone: string;
  email: string;
  managerId: string;
  regionId: string;
  isActive: boolean;
  openingHours: OpeningHours;
  employees: Employee[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface OpeningHours {
  [day: string]: {
    open: string;
    close: string;
    isClosed: boolean;
  };
}

export interface Employee {
  id: string;
  userId: string;
  storeId: string;
  position: string;
  department: string;
  hireDate: Date;
  salary?: number;
  isActive: boolean;
  schedule?: WorkSchedule[];
}

export interface WorkSchedule {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface Region {
  id: string;
  name: string;
  code: string;
  managerId: string;
  stores: Store[];
  isActive: boolean;
}
