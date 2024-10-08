import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class CampaignService {
  resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('transaction-analytics');
  }

  queryAll(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/get/campaigns?${options}`, { observe: 'response' });
  }

  createRequest(data: any): Observable<any> {
    return this.http.post(`${this.resourceUrl}/create/campaign`, data);
  }

  updateRequest(payload: any): Observable<any> {
    return this.http.put(`${this.resourceUrl}/request/update/data`, payload);
  }

  getCategoryList() {
    const api = this.applicationConfigService.getEndpointFor(`transaction-analytics/get/campaign/category`, '/api/', 'v1/');
    return this.http.get(`${api}`);
  }

  details(id: any): Observable<any> {
    const params = new HttpParams().set('campaignId', id);
    return this.http.get<any>(`${this.resourceUrl}/get/campaign/draft/data`, { params });
  }

  public(data: FormData) {
    return this.http.post(`${this.resourceUrl}/campaign/user/upload/file`, data, { observe: 'response' })
  }

  //campaign history
  updateStatus(payload: any) {
    return this.http.post(`${this.resourceUrl}/campaign/update/request`, payload, { observe: 'response' })
  }

  queryChecker(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/get/pending-approval-campaigns?${options}`, { observe: 'response' });
  }

  //pending approval
  updateStatusChecker(data: any): Observable<any> {
    const payload = {
      campaignId: data.campaignId,
      status: data.status,
      remarks: data.comments
    }

    return this.http.post<any[]>(`${this.resourceUrl}/campaign/update/status`, payload, { observe: 'response' });
  }

  transactionHistory(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/get/campaign-transactions-statistics?${options}`, { observe: 'response' });
  }

  transactionHistoryExport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(`${this.resourceUrl}/download/transaction-statistics-sheet?${options}`, { responseType: 'arraybuffer' });
  }

  getDraftsDetails(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/get/campaign-drafts-details?${options}`, { observe: 'response' });
  }

  deleteDraft(campaignId: string) {
    return this.http.delete(`${this.resourceUrl}/delete/campaign/${campaignId}`, { observe: 'response' });
  }

  getPendingApprovalDetails(campaignId: string): Observable<any> {
    return this.http.get<any[]>(`${this.resourceUrl}/get/pending-approval-campaign/${campaignId}`, { observe: 'response' });
  }

  getCampaignDetails(campaignId: string): Observable<any> {
    return this.http.get<any[]>(`${this.resourceUrl}/get/campaign/${campaignId}`, { observe: 'response' });
  }

  getAllGlAccounts() {
    const api = `${this.resourceUrl}/get/gl-accounts`;
    return this.http.get(api);
  }
}
