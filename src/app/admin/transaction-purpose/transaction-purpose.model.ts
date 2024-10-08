import { QueryModel } from 'src/app/shared/common/query.model';

export interface ITransactionPurpose {
  id: number;
  code: string;
  name: string;
  featureCode: string;
  order: number;
  isActive: boolean;
  bannerPublishRequired: boolean;
  defaultNote: string;
  userType: string;
  createdBy: string;
  createdDate: string;
}

export class TransactionPurposeFilter extends QueryModel {
  isActive?: boolean | null;
  featureCode?: string | null;
}

export class TransactionPurposePayload {
  id: number | null = null;
  code: string | null = null;
  name: string | null = null;
  featureCode: string | null = null;
  order: string | null = null;
  isActive: boolean | null = true;
  bannerPublishRequired: boolean | null = null;
  defaultNote: string | null = null;
}

export interface TransactionFeatureType {
  transactionFeatureCode: string;
  transactionFeatureName: string;
}
