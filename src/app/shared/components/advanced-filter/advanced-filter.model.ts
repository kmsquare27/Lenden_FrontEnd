export type AdvancedFilterType =
  | 'text'
  | 'number'
  | 'boolean'
  | 'select'
  | 'multiselect'
  | 'date'
  | 'dateRange'
  | 'rangeNumber';

export interface AdvancedFilterFieldOption {
  label: string;
  value: any;
}

export interface AdvancedFilterField {
  key: string;
  label: string;
  type: AdvancedFilterType;
  placeholder?: string;
  /** For select/multiselect */
  options?: AdvancedFilterFieldOption[];
  /** For select/multiselect when options array items have different keys */
  optionLabel?: string;
  optionValue?: string;
  /** For date/dateRange */
  minDate?: Date | string;
  maxDate?: Date | string;
  /** For dateRange map to from/to keys in outgoing payload */
  rangeKeys?: { from: string; to: string };
  /** Date format override: 'YYYY-MM-DD' (default) or 'ISO' (ISO 8601 string) */
  dateFormat?: 'YYYY-MM-DD' | 'ISO';
  /** For rangeNumber map to min/max keys */
  numberRangeKeys?: { min: string; max: string };
  /** Max input length (text only) */
  maxLength?: number;
  /** Simple validation hint: 'number' | 'alphanumeric' */
  validation?: 'number' | 'alphanumeric';
  /** Explicit PrimeNG KeyFilter token override (e.g., 'int','num','alphanum') */
  keyFilter?: string;
}

export interface AdvancedFilterApplyEvent {
  /** Flattened filters payload matching provided keys/rangeKeys */
  filters: Record<string, any>;
}
