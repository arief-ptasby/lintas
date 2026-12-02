export type OwnershipType = 'Own' | 'Vendor';

export interface CompanySummary {
  id: number;
  code: string;
  name: string;
}

export interface Company {
  id: number;
  code: string;
  name: string;
  ownership_type: OwnershipType;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CompanyDetail extends Company {
  vehicle_count: number;
}

export interface CreateCompany {
  code: string;
  name: string;
  ownership_type: OwnershipType;
  is_active?: boolean;
}

export type UpdateCompany = Partial<CreateCompany>;
