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
  basicInformation: BasicInformation | null;
  userDetails: UserDetails | null;
  ekycData: EkycData | null;
  bankInformation: BankInformation | null;
}

export interface BasicInformation {
  incomeSource: string | null;
  nomineeName: string | null;
  nomineePhoneNo: string | null;
  nomineeRelation: string | null;
  nomineeNidNumber: string | null;
  displayName: string | null;
  walletNo: string | null;
  email: string | null;
  accountNo: string | null;
  accountType: string | null;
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
  userLevel: number | null;
  ekycDataId: number | null;
  porichoyRequestId: string | null;
  groupId: string | null;
  temporaryPasswordValidity: string | null;
  ownReferralCode: string | null;
  mobileOperator: string | null;
  isEnableWeb: boolean | null;
  registrationStatus: boolean;
  onboarderUserType: number | null;
  onboarderIdentity: string | null;
  accountSourceType: number | null;
  isTemporaryPin: boolean | null;
  isPinExpired: boolean | null;
  operatorCode: string | null;
  unscrStatusDate: string | null;
  deviceUniqueId: string | null;
  occupation: string | null;
  banglaQrCode: string | null;
  lastLogin: string | null;
  checkerMakerStatus: number | null;
  checkerName: string | null;
  makerName: string | null;
}

export interface UserDetails {
  proprietorName: string | null;
  organizationName: string;
  monthlyIncome: string | null;
  businessEmail: string | null;
  businessName: string | null;
  typeOfBusiness: string | null;
  businessCategory: string | null;
  businessDivision: string | null;
  businessDistrict: string | null;
  businessThana: string | null;
  businessArea: string | null;
  businessAddress: string;
  subTypeOfBusiness: string | null;
  businessServiceChannel: string | null;
  proposedBusinessArea: string | null;
  proposedBusinessRegion: string | null;
  proposedBusinessTerritory: string | null;
  introducerWallet: string | null;
  introducerName: string | null;
  introducerId: string | null;
  introducerPhone: string | null;
  introducerRelation: string | null;
  tradeLicence: string | null;
  tradeLicenseNumber: string | null;
  tradeLicenseAuthority: string | null;
  taxIdNumber: string | null;
  tradeLicenseAttachment: string | null;
  tradeLicenseExpiryDate: string | null;
  distributorWalletNo: string | null;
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
  sanctionState?: string | null;
}

export interface EkycData {
  fullName: string | null;
  fullNameBn: string | null;
  fatherName: string | null;
  motherName: string | null;
  dob: string | null;
  nid: string | null;
  bloodGroup: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  presentDivision: string | null;
  presentDistrict: string | null;
  presentThana: string | null;
  presentPostalCode: string | null;
  permanentDivision: string | null;
  permanentDistrict: string | null;
  permanentThana: string | null;
  permanentPostalCode: string | null;
  gender: string | null;
  incomeSource: string | null;
  occupation: string | null;
  nidFrontImageData: string | null;
  nidBackImageData: string | null;
  liveSelfieImageData: string | null;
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
  accountType:  string | null;
  cbsClientId:  number | null;
  cbsAccountId: number | null;
  isActive:     boolean | null;
}
