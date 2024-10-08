export interface IAuthenticatedUserInfo {
    token: string
    userIdentity: string
    lastLoginDate: any
    passwordExpiryDate: any
    accountStatus: number
    userLevel: number
    phoneNo: string
    role: number
    merchantIdentity: string
}