import { QueryModel } from "src/app/shared/common/query.model";

export interface IMerchant {
    id: number
    merchantIdentity: string
    userName: string
    email: string
    mobileNo: string
    role: number
    isActive: boolean
    createdDate: string
    updatedDate: string
    status:any;
}

export class MerchantEditPayload {
    id: number | any = null;
    isActive: boolean | null = null;
    role: number | any = null;
    email: string | any;
    mobileNo: string | any;
    status: any;
  }


export class MerchantFilter extends QueryModel {
    userName?: string | null;
    status?: any;
    merchantIdentity: any;
    role: any;
}