export interface UserDetailsResponse {
  responseCode: string;
  responseMessage: string;
  data: UserDetails;
  authUrl: null;
}

export interface UserDetails {
    userIdentity: string | null;
  userName: string | null;
  fullName: string | null;
  email: string | null;
  phoneNumber: string | null;
  nid: string | null;
  gender: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  userStatus: string | null;
  isActive: boolean;
  createdDate: string | null;
  lastLoginDate: string | null;
  accounts: string | null;
}