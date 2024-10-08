import { QueryModel } from "src/app/shared/common/query.model";

export interface IDynamicBilling {
  id: number | any;
  createdBy?: string | any;
  updatedBy?: null | any;
  approvedBy?: null | any;
  createdDate?: Date | any;
  updatedDate?: Date | any;
  approvedDate?: null | any;
  version?: number | any;
  ddlVersion?: null | any;
  formType?: number | any;
  fieldType?: number | any;
  isRequired?: boolean | any;
  validateRegex?: string | any;
  fieldName?: string | any;
  fieldLabel?: string | any;
  datasource?: null | any;
  displayText?: string | any;
  defaultValue?: string | any;
  displayOrder?: number | any;
  isUnique?: boolean | any;
  unique?: boolean | any;
  status?: boolean | any;
  featureCode?: string | any;
  isHidden?: boolean | any;
  isSavable?: boolean | any;
  aggregatorCode?: string | any;
  isReadable?: boolean | any;

  validationRegex?: string | any;
  required?: boolean | any;
  savable?: boolean | any;
  hidden?: boolean | any;
  readable?: boolean | any;
}

export type NewDynamicBilling = Omit<IDynamicBilling, 'id'> & { id: null };

export class IDynamicBillingFilter extends QueryModel {
  featureCode?: string | any;
  aggregatorCode?: string | any;
  formType?: string | any;
  fieldType?: string | any;
  fieldName?: string | any;
  isUnique?: boolean | any;
  isSavable?: boolean | any;
  status?: string | any;
  priority?: string | any;
  fromDate?: any | null;
  toDate?: any | null;
}