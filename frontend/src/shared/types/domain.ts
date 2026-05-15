export type UserRole = "admin" | "empleado";

export interface User {
  id: string;
  name?: string;
  username: string;
  role: UserRole;
  isActive?: boolean;
}

export interface Medication {
  id: string;
  name: string;
  barcode: string;
  stockCurrent: number;
  lastExpirationDate?: string;
  hasExpiredLots?: boolean;
  expiredUnits?: number;
}

export interface InventoryLot {
  id: string;
  medicationId: string;
  entryDate: string;
  expirationDate: string;
  quantityInitial: number;
  quantityCurrent: number;
}

export interface InventoryMovement {
  id: string;
  type: "ENTRY" | "EXIT" | "DISCARD_EXPIRED";
  quantity: number;
  entryDate?: string;
  expirationDate: string;
  lotId?: string;
  note?: string;
  medication?: Medication;
  createdBy?: User;
  createdAt: string;
}

export interface CabinetReading {
  temperature: number;
  humidity: number;
  fanOn: boolean;
  buzzerOn: boolean;
  doorOpen?: boolean;
  createdAt?: string;
}

export interface AlertItem {
  id: string;
  type: string;
  severity: string;
  message: string;
  acknowledged: boolean;
  createdAt: string;
}
