import { HttpResponse, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICogConfig } from './cog.model';

@Injectable({
  providedIn: 'root'
})
export class CogService{

  private url = "admin/cog/report";
  protected resourceUrl : any;
  protected resourceUrl2 : any;
  protected requestUrl: any;

  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService,
    private commonService: CommonService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.configService.getEndpointFor('charge-and-fee');
    this.resourceUrl2 = this.configService.getEndpointFor('admin')
    this.requestUrl = this.configService.getRequestUrlFor('charge-and-fee');
  }

  create(data: ICogConfig, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/cog/charge-config/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_COG_CONFIG,
      remarks: 'ADD_COG_CONFIG'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.resourceUrl}/cog/charge-config/create`);
    // return this.http.post<any>(api,payload);
  }

  update(data: ICogConfig, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/cog/charge-config/update',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_COG_CONFIG,
      remarks: 'EDIT_COG_CONFIG'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/config/edit`);
    // return this.http.post<ICharge>(api, payload);
  }

  validation(payload: any): Observable<any> {
    return this.http.post(`${this.resourceUrl}/cog/charge-config/validate`, payload);
  }

  createSchedule(data: ICogConfig, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/cog/scheduler/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_COG_SCHEDULE,
      remarks: 'ADD_COG_SCHEDULE'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.resourceUrl}/cog/charge-config/create`);
    // return this.http.post<any>(api,payload);
  }

  updateSchedule(data: ICogConfig, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: 'api/v1/admin/cog/scheduler/update',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_SCHEDULER,
      remarks: 'EDIT_SCHEDULER'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/config/edit`);
    // return this.http.post<ICharge>(api, payload);
  }

  cogSchedulerFactory(): Observable<ICogConfig> {
    const api = this.configService.getEndpointFor(`admin/cog/scheduler/factory`);
    return this.http.get<ICogConfig>(api);

  }


  detailsById(id:any) : Observable<ICogConfig> {
    const api = this.configService.getEndpointFor(`charge-and-fee/cog/charge-config/${id}/details`);
    return this.http.get<ICogConfig>(api);
  }
  schedulerDetailsById(id:any) : Observable<ICogConfig> {
    const api = this.configService.getEndpointFor(`admin/cog/scheduler/details/${id}`);
    return this.http.get<ICogConfig>(api);
  }

  deleteConfig(id: number, data: ICogConfig, displayData: any, remarksDetails: any): Observable<HttpResponse<{}>> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/cog/charge-config/delete/${id}`,
      actionType: ActionTypeEnum.DELETE,
      featureCode: FeatureCodeEnum.DELETE_CONFIG,
      remarks: 'DELETE_CONFIG'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.delete(`${this.resourceUrl}/cog/charge-config/delete/${id}`, { observe: 'response' });
  }

  deleteSchedule(featureCode: any, data: ICogConfig, displayData: any, remarksDetails: any): Observable<HttpResponse<{}>> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/admin/cog/scheduler/delete/schedule/featureCode/${featureCode}`,
      actionType: ActionTypeEnum.DELETE,
      featureCode: FeatureCodeEnum.DELETE_SCHEDULE,
      remarks: 'DELETE_SCHEDULE'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.delete(`${this.resourceUrl2}/cog/scheduler/delete/schedule/featureCode/${featureCode}`, { observe: 'response' });
  }

  getAllTypes() {
    const api = this.configService.getEndpointFor(`charge-and-fee/cog/charge-config/getAllTypes`);
    return this.http.get(api);
  }

  getCogList(query: any) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/all`);
    return this.http.get(`${api}?${queryStr}`);
  }

  getCogConfig(query: any) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`charge-and-fee/cog/charge-config/all`);
    return this.http.get(`${api}?${queryStr}`);
  }

  getFeatureList() {
    // const api = this.configService.getEndpointFor(`charge-and-fee/transaction-feature/list`);
    // return this.http.get(api);
    return this.http.get<any>(`${this.resourceUrl2}/cog/scheduler/all`, { observe: 'response' });
  }

  featureList(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/transaction-feature/list`, { observe: 'response' });
  }

  cogProcessHistoryList(query: any): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl2}/cog/process/all?${queryStr}`, { observe: 'response' });
  }

  cogScheduleServiceList(query: any): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl2}/cog/scheduler/all?${queryStr}`, { observe: 'response' });
  }

  exportCogList(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const api = this.configService.getEndpointFor(`${this.url}/download`);
    return this.http.get(`${api}?${options}`, { responseType: 'arraybuffer' });
  }
}
