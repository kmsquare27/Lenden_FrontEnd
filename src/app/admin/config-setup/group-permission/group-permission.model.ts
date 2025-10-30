import { QueryModel } from 'src/app/shared/common/query.model';

export interface ITransactionFeature {
  transactionFeatureName: string;
  transactionFeatureCode: string;
  transactionFeatureDescription: string;
  allowed: boolean;
}

export interface IGroupPermission {
  id?: number;
  group: string;
  groupName?: string;
  userType: number;
  userTypeName?: string;
  features?: ITransactionFeature[];
  createdDate?: Date;
  updatedDate?: Date;
}

export interface IGroupPermissionMatrix {
  group: string;
  userType: number;
  features: ITransactionFeature[];
}

export class IGroupPermissionFilter extends QueryModel {
  group?: string;
  userType?: number;
  fromDate?: Date;
  toDate?: Date;
}
