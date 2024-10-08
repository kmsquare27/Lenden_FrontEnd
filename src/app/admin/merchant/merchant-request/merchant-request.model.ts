import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchantRequest {
  merchantId?: number;
  userIdentity?: string;
  mobileNo?: string;
  firstName?: string;
  lastName?: string;
  nid?: string;
  dob?: Date;
  createdDate?: string;
  isActive?: boolean;
  ekycLevel?: number;
  merchantLegalName?: string;
  organizationName?: string;
  merchantAddress?: string;
  merchantCategory?: string;
  tin?: string;
  checkerMakerStatus?: number;
}

export class IMerchantRequestFilter extends QueryModel {
  userIdentity?: string | null;
  name?: string | null;
  nid?: string | null;
  isActive?: string | null;
  checkerMakerStatus?: string | null;
  accountType?: any | null;
  accountSource?: any | null;
  ekycLevel?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
}

export class IMerchantBankAccount extends QueryModel {
  id?:'';
  userIdentity?: any ;
  bankAccountName?: string | null;
  bankName?: string | null;
  bankBranchName?: string | null;
  bankAccountNo?: string | null;
  routingNumber?: string | null;
  accountType?: any | null;
  remarks?: any | null;
  isActive?: boolean;
}
