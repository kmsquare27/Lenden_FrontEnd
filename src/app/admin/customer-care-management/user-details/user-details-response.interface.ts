export interface UserDetailsResponse {
  responseCode:    string;
  responseMessage: string;
  data:            UserDetails;
  authUrl:         string | null;
}

export interface UserDetails {
  fullName:            string;
  displayName:         string | null;
  nid:                 string;
  clientId:            number;
  isActive:            boolean;
  groupId:             string;
  isUserExist:         boolean;
  registrationStatus:  boolean;
  accountStatus:       number;
  userLevel:           number;
  email:               string | null;
  address:             string;
  profilePhoto:        string | null;
  merchantName:        string | null;
  rateCardId:          string | null;
  merchantType:        string | null;
  pointOfContact:      string | null;
  pocNid:              string | null;
  pocMobileNo:         string | null;
  agentTransferable:   boolean;
  userType:            number;
  userTypeString:      string | null;
  distributorWalletNo: string | null;
  dsrWalletNo:         string | null;
  userAccountsDtos:    UserAccountsDto[];
}

export interface UserAccountsDto {
  accountNo:    string | null;
  accountType:  string;
  cbsClientId:  number;
  cbsAccountId: number;
  isActive:     boolean;
}
