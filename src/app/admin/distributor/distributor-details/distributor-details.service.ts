import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonService } from 'src/app/shared/services/common.service';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';


@Injectable({
  providedIn: 'root'
})
export class DistributorDetailsService {
  resourceUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('user/onboarding-details');
  }

  getDistributorDetails(mobile: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${mobile}`, { observe: 'response' });
  } 
}
