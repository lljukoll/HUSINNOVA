export interface ValidationIndicator {
  id: number;
  indicator_name: string;
  pre_value: number;
  post_value: number;
  unit: string;
  sort_order: number;
}

export interface ValidationReport {
  id: number;
  project_id: number;
  traffic_light: { value: 'green' | 'yellow' | 'red'; label: string } | null;
  summary: string;
  final_report_file: {
    url: string;
    original_name: string;
    page_count: number | null;
  } | null;
  submitted_by: { id: number; name: string } | null;
  submitted_at: string | null;
  indicators: ValidationIndicator[];
  created_at: string;
  updated_at: string;
}

export interface ValidationReportFormData {
  traffic_light: 'green' | 'yellow' | 'red';
  summary: string;
  final_report?: File;
  indicators: {
    indicator_name: string;
    pre_value: number | string;
    post_value: number | string;
    unit: string;
  }[];
}
