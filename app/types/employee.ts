
export interface EmployeeModel {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
  department?: string;
  job_title?: string;
  salary?: number;
  active: boolean;
  birth_date?: string;
  start_date?: string;
  end_date?: string;
  medias?: object;
  created_at?: string;
  updated_at?: string;
}