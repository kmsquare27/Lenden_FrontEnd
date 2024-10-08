import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class ProfileMakerCheckerService {
  protected resourceUrl;
 
  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('merchant');
  }
  
  pendingList(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/profile-update-history/request/pending/list?${options}`, { observe: 'response' });
  }

  checkProfileRequest(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/profile-update-history/request/check`,
      payload,
      { observe: 'response' }
    );
  }
}