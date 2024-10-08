import { QueryModel } from "src/app/shared/common/query.model"

export interface IBankInfo {
  instituteCode: string
  swiftCode: any
  instituteName: string
  glAccForAddMoney: any
  glAccForSendMoney: any
  operationType: number
}

export interface IBranchInfo {
  branchCode: string
  branchName: string
  routingNumber: string
  branchAddress: string
  instituteCode: string
}

export class ILinkedBankFilter extends QueryModel {
  userIdentity?: any;
  bankAccountNumber: any;
  instituteName: any;
  isActive: any;
  userType?: any;
  fromDate?: any | null;
  toDate?: any | null;

}
export class BankFilter extends QueryModel {
  instituteCode?: string | null;
  instituteName?: string | null;
  operationType?: any;
  fromDate?: any | null;
  toDate?: any | null;

}

export class BranchFilter extends QueryModel {
  instituteCode?: string;
  branchName?: string;
  branchCode?: string;
  isActive?: boolean;
}

