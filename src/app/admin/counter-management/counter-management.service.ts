import { HttpResponse, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICounterForm } from './counter-management.model'


@Injectable({
    providedIn: 'root'
  })
  export class CounterService{
  
    protected resourceUrl : any;
  
    constructor(
      private http: HttpClient,
      private configService: ApplicationConfigService,
      private commonService: CommonService,
      protected tempRequestService: TempRequestService,
    ) {
      this.resourceUrl = this.configService.getEndpointFor('merchant-bulk-disbursement/counter-portal');
    }

    createCounter(data:any,displayData:any,remarksDetails:any){
          return this.http.post(`${this.resourceUrl}/account/temp/create`, data);


    }

    detailsByUsername(userName:any) : Observable<ICounterForm> {
      const api = `${this.resourceUrl}/account/counter/details/${userName}`;
      return this.http.get<ICounterForm>(api);
    }

    update(data: ICounterForm, displayData:any, remarksDetails:any) : Observable<any> {
      const payload = {
        data,
        displayData,
        remarksDetails,
        url: '/api/v1/merchant-bulk-disbursement/counter-portal/account/counter/update',
        actionType: ActionTypeEnum.POST,
        featureCode: FeatureCodeEnum.EDIT_COUNTER,
        remarks: 'EDIT_COUNTER'
      }
      return this.tempRequestService.makeRequest(payload);
    }

    getCounterList(query: any) {
      const queryStr = this.commonService.toQueryString(query);
      const api = `${this.resourceUrl}/account/admin/all`;
      return this.http.get(`${api}?${queryStr}`);
    }

    changePassword(data:any, displayData:any, remarksDetails:any) : Observable<any> {
      const payload = {
        data,
        displayData,
        remarksDetails,
        url: '/api/v1/merchant-bulk-disbursement/counter-portal/account/counter/change/password',
        actionType: ActionTypeEnum.POST,
        featureCode: FeatureCodeEnum.COUNTER_PASSWORD_CHANGE,
        remarks: 'COUNTER_PASSWORD_CHANGE'
      }
      return this.tempRequestService.makeRequest(payload);
    }

    pendingCounter(query: any){
      const queryStr = this.commonService.toQueryString(query);
      const api = `${this.resourceUrl}/account/temp/all`;
      return this.http.get(`${api}`);
    }

    counterApproveReject(payload: any): Observable<any> {
      return this.http.post<any[]>(`${this.resourceUrl}/account/temp/account/approval`, payload, { observe: 'response' });
    }

    updateStatus(payload: any): Observable<any> {
      const apiUrl = `${this.resourceUrl}/account/counter/update/status`;
      return this.http.post(apiUrl, payload);
    }

}