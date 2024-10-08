import { QueryModel } from "src/app/shared/common/query.model"

export class ICounterForm{
    merchantIdentity?:any ;
    userName? : string;
    counterName? : string;
    password? : string;
    email? : string;
    mobileNo? : string;
    isActive?:boolean;
    status?:any;
    smsReceiverType?:any;

}
export class ICounterFilter extends QueryModel{
    merchantIdentity?:any ;
    userName? : string;
    password? : string;
    email? : string;
    mobileNo? : string;
    isActive?:boolean;
    status?:any;
    fromDate?: any | null;
    toDate?: any | null;
}