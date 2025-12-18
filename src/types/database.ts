export type PaymentMode = 'BATTA_ONLY' | 'SALARY_ONLY' | 'BATTA_AND_SALARY';
export type SettlementType = 'WEEKLY' | 'MONTHLY';
export type SettlementComponent = 'BATTA' | 'SALARY';

export interface Driver {
  id: string;
  name: string;
  payment_mode: PaymentMode;
  created_at: string;
}

export interface Route {
  id: string;
  origin: string;
  destination: string;
  batta_per_trip: number;
  salary_per_trip: number;
  created_at: string;
}

export interface Trip {
  id: string;
  driver_id: string;
  route_id: string;
  vehicle_number: string;
  trip_date: string;
  trip_count: number;
  batta_amount: number;
  salary_amount: number;
  batta_settled: boolean;
  salary_settled: boolean;
  created_at: string;
  driver?: Driver;
  route?: Route;
}

export interface Settlement {
  id: string;
  driver_id: string;
  settlement_type: SettlementType;
  amount: number;
  settled_at: string;
  driver?: Driver;
}

export interface SettlementItem {
  id: string;
  settlement_id: string;
  trip_id: string;
  component: SettlementComponent;
  amount: number;
  trip?: Trip;
}

export interface DriverWithPending extends Driver {
  pending_batta: number;
  pending_salary: number;
  total_trips: number;
}
