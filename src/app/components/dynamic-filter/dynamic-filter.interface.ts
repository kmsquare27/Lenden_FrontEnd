export interface DynamicReportResponse {
  responseCode: string;
  responseMessage: string;
  data: DynamicReportDefinition[];
}

export interface DynamicReportDefinition {
  reportCode: string;
  reportName: string;
  isCustomReport: boolean;
  filterRangeInDays: number;
  isActive: boolean;
  dynamicParameterDtoList: DynamicParameter[];
}

export interface DynamicParameter {
  parameterCode: string;
  parameterKey: string;
  parameterDisplayName: string;
  parameterDataType: 'String' | 'Date' | 'Integer';
  isMandatory: boolean;
  hasDropdown: boolean;
  hasDependency: boolean;
  dependencyParameterCode: string | null;
  isVisible: boolean;
  parameterOrder: number;
  dropdownOptionDtoList: DropdownOption[];
}

export interface DropdownOption {
  value: string;
  displayText: string;
}

export interface FilterValues {
  [key: string]: any;
}
