import { QueryModel } from "src/app/shared/common/query.model";

export interface ITicket {

}

export class ITicketFilter extends QueryModel {
  eventName?:any;
  eventDetailsCode?:any;
  eventTypeCode?:any;
  ticketCategoryName?:any;
  eventPartner?:any;
  status?: any;
  eventDayFromDate?: any | null;
  eventDayToDate?: any | null;
  purchasedBy?: any;
  transactionId?: any;
}

export class ITicket extends QueryModel {
  eventDetailsCode?: string | any;

}
export class ITicketForm extends QueryModel {
  id?:number | null = null;
  eventDetailsCode?:number | null =null;
  eventTypeCode?: string | any;
  eventType?: string | any;
  eventPartner?: string | any;
  eventDetailsName?: string | any;
  eventName?: string | any;
  eventStartDate?: any;
  venue?: string | any;
  eventStartTime?: string | any;
  eventExpirationDate?: string | any;
  eventExpirationTime?: string | any;
  maxPerTransaction?: any;
  maxPerAccount?: any;
  maxPerDay?: any;

}

export class IPartnerForm extends QueryModel {
  id?:number | null = null;
  partnerWalletNo?:string | any;
  eventPartnerName?: string | any;
}