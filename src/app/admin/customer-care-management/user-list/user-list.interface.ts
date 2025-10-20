export interface UserListItem {
  phoneNumber: string;
  onboarderIdentity: string;
  onboarderUserType: string;
  accountSourceType: string;
  occupation: string | null;
  fullName: string;
  nid: string;
  userLevel: string;
  gender: string;
  presentAddress: string;
  requstedAt: string; // Note: API has typo - should be "requestedAt"
  userType: string;
  userId: number;
  introducerName: string;
  introducerIdentity: string;
  dob: string;
  businessName: string;
  remarks: string;
  pinResetDate: string | null;
}

export interface UserListResponse {
  data: UserListItem[];
  totalRecords: number;
  currentPage: number;
  pageSize: number;
}
