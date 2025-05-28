export interface IFraudRule {
  id: number;
  ruleName: string;
  description: string;
  startDate: string;
  endDate: string;
  isGeoLocationActive: boolean;
  distance: number;
  transactionCount: number;
  transactionFeatureName: string;
  transactionFeatureCode: string;
  amount: number;
  userType: number;
  timeInterval: number;
  unitOfTime: number; // Assuming this is an enum or a number representing the unit of time, e.g., 1 for days, 2 for months, etc.
  amountCondition: number;
  isRatio: boolean;
  isSameSender: boolean;
  isSameReceiver: boolean;
  isSameAmount: boolean;
  isActive: boolean;
  accountActivityFraud: boolean;
  transactionalFraud: boolean;
  checkLoginActivity: boolean;
  sendSms: boolean;
  sendEmail: boolean;
  createdBy?: string;
  updatedBy?: string;
  approvedBy?: string;
  createdDate?: string;
  updatedDate?: string;
  approvedDate?: string;
}

export interface IFraudRuleFilter {
  pageNumber: number;
  pageSize: number;
  ruleName?: string;
  transactionFeatureCode?: string;
  isActive?: string;
  fromDate?: string;
  toDate?: string;
}

export class FraudRuleFilter implements IFraudRuleFilter {
  constructor(
    public pageNumber: number = 0,
    public pageSize: number = 10,
    public ruleName?: string,
    public transactionFeatureCode?: string,
    public isActive?: string,
    public fromDate?: string,
    public toDate?: string
  ) {}
}
export interface ISuspiciousInfo {
  suspiciousId?: number;
  remarks?: string;
  transactionFeatureCode?: string;
  transactionFeatureName?: string;
}
export interface ISuspiciousFilter {
  id?: number;
  pageNumber: number; // Removed the ? to make it required
  pageSize: number; // Removed the ? to make it required
  userIdentity?: string;
  ruleId?: number;
  transactionFeatureCode?: string;
  isActive?: boolean;
  fromDate?: string;
  toDate?: string;
}
export class SuspiciousFilter implements ISuspiciousFilter {
  constructor(
    public pageNumber: number = 0,
    public pageSize: number = 10,
    public userIdentity?: string,
    public ruleId?: number,
    public userType?: string,
    public transactionFeatureCode?: string,
    public fromDate?: string,
    public toDate?: string
  ) {}
}

export type NewFraudRule = Omit<IFraudRule, 'id'> & { id: null };
