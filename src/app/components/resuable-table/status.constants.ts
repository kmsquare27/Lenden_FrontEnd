import { StatusMapping, StatusConfig } from './table-config.interface';

export const EMONEY_STATUS_CONFIG: StatusConfig[] = [
  { value: 1, label: 'Pending', styleClass: 'bg-yellow-100 text-yellow-800' },
  { value: 2, label: 'Approved', styleClass: 'bg-green-100 text-green-800' },
  { value: 3, label: 'Rejected', styleClass: 'bg-red-100 text-red-800' },
  { value: 4, label: 'Processing', styleClass: 'bg-blue-100 text-blue-800' },
  { value: 5, label: 'Failed', styleClass: 'bg-red-100 text-red-800' },
  { value: 6, label: 'Completed', styleClass: 'bg-green-100 text-green-800' },
];

export const KYC_STATUS_CONFIG: StatusConfig[] = [
  { value: 1, label: 'Submitted', styleClass: 'bg-blue-100 text-blue-800' },
  {
    value: 2,
    label: 'Under Review',
    styleClass: 'bg-yellow-100 text-yellow-800',
  },
  { value: 3, label: 'Approved', styleClass: 'bg-green-100 text-green-800' },
  { value: 4, label: 'Rejected', styleClass: 'bg-red-100 text-red-800' },
  {
    value: 5,
    label: 'Resubmission Required',
    styleClass: 'bg-orange-100 text-orange-800',
  },
];

export const GENERAL_STATUS_CONFIG: StatusConfig[] = [
  { value: 1, label: 'Active', styleClass: 'bg-green-100 text-green-800' },
  { value: 2, label: 'Inactive', styleClass: 'bg-gray-100 text-gray-800' },
  { value: 3, label: 'Pending', styleClass: 'bg-yellow-100 text-yellow-800' },
  { value: 4, label: 'Suspended', styleClass: 'bg-red-100 text-red-800' },
  { value: 5, label: 'Deleted', styleClass: 'bg-red-200 text-red-900' },
];

export const STATUS_MAPPING: StatusMapping = {
  emoney: EMONEY_STATUS_CONFIG,
  kyc: KYC_STATUS_CONFIG,
  general: GENERAL_STATUS_CONFIG,
};

// Utility functions for status handling
export class StatusUtils {
  static getStatusConfig(
    statusType: 'emoney' | 'kyc' | 'general',
    value: any
  ): StatusConfig | null {
    const configs = STATUS_MAPPING[statusType];
    return configs.find((config) => config.value == value) || null;
  }

  static getStatusLabel(
    statusType: 'emoney' | 'kyc' | 'general',
    value: any
  ): string {
    const config = this.getStatusConfig(statusType, value);
    return config?.label || String(value);
  }

  static getStatusClass(
    statusType: 'emoney' | 'kyc' | 'general',
    value: any
  ): string {
    const config = this.getStatusConfig(statusType, value);
    return config?.styleClass || 'bg-gray-100 text-gray-800';
  }

  static getAllStatusOptions(
    statusType: 'emoney' | 'kyc' | 'general'
  ): { label: string; value: any }[] {
    return STATUS_MAPPING[statusType].map((config) => ({
      label: config.label,
      value: config.value,
    }));
  }
}
