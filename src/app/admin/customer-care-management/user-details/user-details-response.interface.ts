export interface UserDetailsResponse {
  responseCode:    string;
  responseMessage: string;
  data:            UserDetailsData;
  authUrl:         string | null;
}

export interface UserDetailsData {
  userType: number;
  phoneNo: string;
  userOnboarderType: string | null;
  userOnboarderIdentity: string | null;
  currentBalance: number;
  basicInformation: BasicInformation;
  userDetails: UserDetails;
  ekycData: EkycData;
  bankInformation: BankInformation | null;
}

export interface BasicInformation {
  incomeSource: string | null;
  nomineeName: string | null;
  nomineePhoneNo: string | null;
  nomineeRelation: string | null;
  nomineeNidNumber: string | null;
  displayName: string | null;
  walletNo: string;
  email: string | null;
  accountNo: string | null;
  accountType: string;
  accountStatus: number;
  badLoginAttempt: number;
  tempBlockDate: string | null;
  agentTransferable: boolean;
  tempUnblockDate: string | null;
  profilePhoto: string | null;
  isActive: boolean;
  usedReferralCode: string | null;
  qrCode: string | null;
  avatar: string | null;
  userLevel: number;
  ekycDataId: number;
  porichoyRequestId: string | null;
  groupId: string;
  temporaryPasswordValidity: string;
  ownReferralCode: string;
  mobileOperator: string | null;
  isEnableWeb: boolean | null;
  registrationStatus: boolean;
  onboarderUserType: number;
  onboarderIdentity: string;
  accountSourceType: number;
  isTemporaryPin: boolean;
  isPinExpired: boolean;
  operatorCode: string | null;
  unscrStatusDate: string | null;
  deviceUniqueId: string | null;
  occupation: string;
  banglaQrCode: string;
  lastLogin: string | null;
  checkerMakerStatus: number;
  checkerName: string;
  makerName: string;
}

export interface UserDetails {
  proprietorName: string | null;
  organizationName: string;
  monthlyIncome: string | null;
  businessEmail: string | null;
  businessName: string;
  typeOfBusiness: string;
  businessCategory: string | null;
  businessDivision: string;
  businessDistrict: string;
  businessThana: string;
  businessArea: string | null;
  businessAddress: string;
  subTypeOfBusiness: string | null;
  businessServiceChannel: string | null;
  proposedBusinessArea: string | null;
  proposedBusinessRegion: string | null;
  proposedBusinessTerritory: string | null;
  introducerWallet: string;
  introducerName: string;
  introducerId: string;
  introducerPhone: string;
  introducerRelation: string;
  tradeLicence: string | null;
  tradeLicenseNumber: string;
  tradeLicenseAuthority: string;
  taxIdNumber: string;
  tradeLicenseAttachment: string;
  tradeLicenseExpiryDate: string;
  distributorWalletNo: string;
  dsrWalletNo: string | null;
  distributorBusinessName: string | null;
  merchantServiceFeeType: string | null;
  merchantCategory: string | null;
  merchantServiceFee: string | null;
  merchantMaxFee: string | null;
  merchantMinFee: string | null;
  merchantFeeDirection: string | null;
  merchantTypeName: string | null;
  merchantTypeReference: string | null;
  merchantDescription: string | null;
  merchantName: string | null;
  merchantAddress: string | null;
  merchantCode: string | null;
  merchantDetailsId: string | null;
  merchantGroup: string | null;
  merchantLegalName: string | null;
  merchantCategoryCode: string | null;
  merchantCategoryDescription: string | null;
  qrUrl: string | null;
  accountSource: string | null;
  rateCardId: string | null;
  settlementInDays: string | null;
  merchantUserHierarchyRange: string | null;
  logo: string | null;
  contactType: string | null;
  nameContactPerson: string | null;
  numberContactPerson: string | null;
  emailContactPerson: string | null;
  addressContactPerson: string | null;
  nidContactPerson: string | null;
  shopAddress: string | null;
  shopDistrict: string | null;
  shopThana: string | null;
  shopPostCode: string | null;
  webAddress: string | null;
  facebookLink: string | null;
  otherLink: string | null;
  tinnumber: string | null;
  binnumber: string | null;
}

export interface EkycData {
  fullName: string;
  fullNameBn: string | null;
  fatherName: string | null;
  motherName: string | null;
  dob: string;
  nid: string;
  bloodGroup: string | null;
  presentAddress: string;
  permanentAddress: string;
  presentDivision: string | null;
  presentDistrict: string;
  presentThana: string;
  presentPostalCode: string;
  permanentDivision: string | null;
  permanentDistrict: string;
  permanentThana: string;
  permanentPostalCode: string;
  gender: string;
  incomeSource: string | null;
  occupation: string | null;
  nidFrontImageData: string;
  nidBackImageData: string;
  liveSelfieImageData: string;
  signatureImageData: string;
  nidPermanentAddress: string | null;
  userLevel: number;
}

export interface BankInformation {
  // Define properties as needed when structure is available
}

// Legacy interface for backward compatibility
export interface UserAccountsDto {
  accountNo:    string | null;
  accountType:  string;
  cbsClientId:  number;
  cbsAccountId: number;
  isActive:     boolean;
}
