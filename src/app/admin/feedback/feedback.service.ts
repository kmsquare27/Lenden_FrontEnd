import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class FeedbackService {

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) { }

  query(userType: any, queryParams?: any): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(`${userType}/feedback/list`);
    const options: any = this.commonService.toQueryString(queryParams);
    return this.http.get<any>(`${resourceUrl}?${options}`, { observe: 'response' });
  }
}
