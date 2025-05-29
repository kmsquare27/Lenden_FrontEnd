import { QueryModel } from "src/app/shared/common/query.model"

export interface AdminUser {
  id: number
  userName: string
  firstName: string
  lastName: string
  email: string
  isActive: boolean;
  active: boolean;
  imageUrl: any
  phoneNumber: string
  adminRole?: AdminRole,
  roleName: string,
  roleId: any,
  roleList: any,
  twoFactorAuthEnabled: boolean
  dob: string
  nid: string
  gender: string
  presentAddress: string
  permanentAddress: string
}

export interface AdminRole {
  id: number
  name: string
  isActive: boolean
  createdAt: string
}

export class UserFilter extends QueryModel {
  name?: string | null;
  email?:string | null;
  isActive?:boolean | null;
  fromDate?: any | null;
  toDate?: any | null;
}
