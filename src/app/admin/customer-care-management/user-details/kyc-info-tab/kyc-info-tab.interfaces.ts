export interface EkycData {
  id: number;
  userIdentity: string;
  nidFrontImageData: string;
  nidBackImageData: string;
  nidFrontImageUrl: string;
  nidBackImageUrl: string;
  liveSelfieImageUrl: string;
  signatureImageUrl: string;
  fullName: string;
  fatherName: string | null;
  motherName: string | null;
  dob: string;
  nid: string;
  bloodGroup: string | null;
  nidPermanentAddress: string | null;
  parmanentAddress: string;
  permanentDivision: string | null;
  permanentDistrict: string;
  permanentThana: string;
  permanentPostalCode: string;
  presentAddress: string;
  presentDivision: string | null;
  presentDistrict: string;
  presentThana: string;
  presentPostalCode: string;
  gender: string;
  liveSelfieImageData: string;
  signatureImageData: string;
  userLevel: number;
}

export interface KycRequest {
  // Define based on actual kycRequestResponse data structure
  id?: number;
  verificationId?: string;
  serialNo?: string;
  registrationDate?: string;
  nid?: string;
  name?: string;
  phoneNumber?: string;
  submissionDate?: string;
  status?: string;
}

export interface KycRequestResponse {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  data: KycRequest[];
}

export interface KycDetailsData {
  verificationId: string;
  smartNid: string | null;
  originalNid: string | null;
  dob: string | null;
  nameEng: string | null;
  nameBn: string | null;
  fatherName: string | null;
  motherName: string | null;
  spouseName: string | null;
  occupation: string | null;
  bloodGroup: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  placeBirth: string | null;
  kycStatus: string;
  ecProcessStatus: string;
  validationProcessStatus: string;
  phoneNumber: string;
  status: string;
  validationDate: string | null;
  textInfo: boolean;
  nidPhoto: boolean;
  appPhoto: boolean;
  remarks: string;
}

export interface KycInfoData {
  ekycData?: EkycData;
  kycRequestResponse?: KycRequestResponse;
}
