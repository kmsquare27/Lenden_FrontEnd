import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITicketForm, ITicket} from './ticket.model';
import { HttpClient, HttpParams } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class TicketService {
  resourceUrl: string;
  requestUrl: string;
  merchantUrl: string;
  private ticketSource = new BehaviorSubject<any>(null);
  currentTicket = this.ticketSource.asObservable();
  
  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected configService: ApplicationConfigService,
  ) {
    this.resourceUrl = this.configService.getEndpointFor('payment/ticket');
    this.requestUrl = this.configService.getRequestUrlFor('payment/ticket');
    this.merchantUrl = this.configService.getRequestUrlFor('merchant');
  }

  ticketInventoryList(query:any): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl}/admin/all/event/details?${queryStr}`, { observe: 'response' });

  }

  // getEventNameDropdown(data:any): Observable<any> {
  //   const params = new HttpParams().set('eventDetailsCode', data);
  //   const api = `${this.resourceUrl}/admin/all/ticket/details`;
  //   return this.http.get(api, { params });
  // }

  // getEventTypeDropdown(data:any): Observable<any> {
  //   const params = new HttpParams().set('eventDetailsCode', data);
  //   const api = `${this.resourceUrl}/admin/all/ticket/details`;
  //   return this.http.get(api, { params });
  // }
  // getEventPartnerDropdown(data:any): Observable<any> {
  //   const params = new HttpParams().set('eventDetailsCode', data);
  //   const api = `${this.resourceUrl}/admin/all/ticket/details`;
  //   return this.http.get(api, { params });
  // }

  eventType(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/admin/all/event-type`, { observe: 'response' });
  }

  eventPartner(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/admin/all/event/partner`, { observe: 'response' });
  }

  ticketCategoryNameDropdown(data:any): Observable<any> {
    const params = new HttpParams().set('eventDetailsCode', data);
    const api = `${this.resourceUrl}/admin/all/ticket/details?pageSize=-1`;
    return this.http.get(api, { params });

    // return this.http.get<any>(`${this.resourceUrl}/admin/all/ticket/details`, { observe: 'response' });
  }

  create(data: ITicketForm, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/payment/ticket/admin/event/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_EVENT,
      remarks: 'CREATE_EVENT'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: ITicketForm, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/payment/ticket/admin/event/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_EVENT,
      remarks: 'EDIT_EVENT'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/config/edit`);
    // return this.http.post<ICharge>(api, payload);
  }

  allRunningEventDetails(){
    return this.http.get<any>(`${this.resourceUrl}/admin/all/event/details`, { observe: 'response' });
  }

  // detailsByEventDayDetailsCode(code:any) : Observable<ITicket> {
  //   const api = this.configService.getEndpointFor(`admin/all/ticket/details/${code}`);
  //   return this.http.get<ITicket>(api);
  // }

  detailsByTicketDetailsCode(data: any,query: any): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
  const params = new HttpParams().set('eventDetailsCode', data);

  const api = `${this.resourceUrl}/admin/all/ticket/details`;

  const fullUrl = `${api}?${queryStr}`;

  return this.http.get(fullUrl, { params });
  }

  ticketStatusDropdown(data:any){
    const params = new HttpParams().set('eventDetailsCode', data);
    const api = `${this.resourceUrl}/admin/all/ticket/details`;
    return this.http.get(api, { params });
  }
  
  ticketCategoryDropdown(data:any,query:any){
    const queryStr = this.commonService.toQueryString(query);
    const params = new HttpParams().set('eventDetailsCode', data);
    const api = `${this.resourceUrl}/admin/all/ticket/details`;
    const fullUrl = `${api}?${queryStr}`;
    return this.http.get(fullUrl, { params });

    // const params = new HttpParams().set('eventDetailsCode', data);
    // const api = `${this.resourceUrl}/admin/all/ticket/details`;
    // return this.http.get(api, { params });
  }

  detailsByEventDetailsCode(data: any): Observable<any> {
    const params = new HttpParams().set('eventDetailsCode', data);

    const api = `${this.resourceUrl}/admin/all/event/details`;

    return this.http.get(api, {params});
  }

  fileUpload(payload: FormData){
    return this.http.post(`${this.resourceUrl}/admin/upload/file`, payload);

  }

  partnerConfigDetails(){
    return this.http.get<any>(`${this.resourceUrl}/admin/partner/details`, { observe: 'response' });
  }

  getAllMerchant(){
    return this.http.get<any>(`${this.merchantUrl}/all`, { observe: 'response' });
  }

  createPartner(data: ITicketForm, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/payment/ticket/admin/event/partner/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_PARTNER,
      remarks: 'CREATE_PARTNER'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  updateTicketStatus(payload: any,): Observable<any> {
    return this.http.post(`${this.resourceUrl}/admin/update/status`, payload);
  }

  exportQR(ticketId: string) {
    return this.http.get(`${this.resourceUrl}/download/${ticketId}?platformType=admin`, { responseType: 'arraybuffer' });
  }
  
  changeTicket(ticket: any) {
    this.ticketSource.next(ticket);
  }
}  
