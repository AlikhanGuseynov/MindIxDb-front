export interface HeaderAction {
  id: string;
  label: string;
  icon?: string;
  severity?: 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger' | 'help' | 'contrast';
  outlined?: boolean;
}

export interface HeaderConfig {
  title?: string;
  subtitle?: string;
  showBreadcrumbs?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  actions?: HeaderAction[];
}

export interface BreadcrumbItem {
  label: string;
  route?: string[];
  icon?: string;
}
