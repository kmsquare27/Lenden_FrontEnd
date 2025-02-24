import { Injectable } from '@angular/core';
import { IUNSanctionedUser } from './un-sanction.model';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { CommonService } from 'src/app/shared/services/common.service';

export type EntityResponseType = HttpResponse<IUNSanctionedUser>;

@Injectable({
  providedIn: 'root',
})
export class UnSanctionService {
  protected resourceUrl: string;
  protected requestUrl: string;
  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
    protected commonService: CommonService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/un-sanction');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('user/un-sanction');
  }

  query(params?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(params);
    return this.http.get<IUNSanctionedUser[]>(
      `${this.resourceUrl}/list/all?${options}`
    );
  }

  find(nid: string): Observable<EntityResponseType> {
    return this.http.get<IUNSanctionedUser>(
      `${this.resourceUrl}/details/${nid}`,
      { observe: 'response' }
    );
  }

  saveUnSanctionInfo(data: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/save`, data);
  }
}
