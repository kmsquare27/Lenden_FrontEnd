import { QueryModel } from 'src/app/shared/common/query.model';

export interface IMerchantRegistered {
  walletNo?: string;
  mobileNo?: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  merchantLegalName?: string;
  merchantCategoryCode?: string;
  merchantCategoryDescription?: string;
  avatar?: any;
  nid?: string;
  oldNid?: string;
  dob?: string;
  clientId?: number;
  badLiAttempt?: number;
  tempBlockDate?: any;
  tempUnblockDate?: any;
  accountStatus?: number;
  merchantGroup?: any;
  merchantCode?: string;
  organizationName?: string;
  merchantName?: string;
  merchantAddress?: string;
  logo?: any;
  lastLogin?: any;
  checkerMakerStatus?: number;
  checkerName?: string;
  makerName?: any;
  remarks?: string;
  businessName?: string;
  typeOfBusiness?: any;
  businessCategory?: string;
  businessEmail?: string;
  contactNo?: string;
  incomeSource?: string;
  monthlyIncome?: string;
  tin?: string;
}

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

export class IMerchantRegisteredFilter extends QueryModel {
  userIdentity?: string | null;
  walletNo?: string | null;
  phoneNo?: string | null;
  district?: string | null;
  thana?: string | null;
  approvedDate?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
  ownerName?: string | null;
  merchantName?: string | null;
  nationalId?: string | null;
  settlementInDays?: any;
  accountType?: any | null;
  accountSource?: any | null;
}

// API Response Interface
export interface IMerchantApiResponse {
  responseCode: string;
  responseMessage: string;
  data: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    data: INewMerchantRegistered[];
  };
}

export interface INewMerchantRegistered {
  phoneNumber: string;
  fullName: string;
  onboarderIdentity: string;
  onboarderUserType: string;
  accountSourceType: string;
  occupation: string;
  nid: string;
  userLevel: string;
  gender: string;
  presentAddress: string;
  requstedAt: string;
  userType: string;
  userId: number;
}

export class IMerchantBankAccount extends QueryModel {
  id?: '';
  userIdentity?: any;
  bankAccountName?: string | null;
  bankName?: string | null;
  bankBranchName?: string | null;
  bankAccountNo?: string | null;
  routingNumber?: string | null;
  accountType?: any | null;
  remarks?: any | null;
  isActive?: boolean;
}
