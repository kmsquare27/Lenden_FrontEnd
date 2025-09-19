import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from './common.service';
import { AddressResponse } from 'src/app/admin/agent/agent.model';
@Injectable({
  providedIn: 'root',
})
export class AddressServiceService {
  protected divisionUrl: string;
  protected districtUrl: string;
  protected thanaUrl: string;
  protected postOfficeUrl: string;
  constructor(
    protected http: HttpClient,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.divisionUrl = this.applicationConfigService.getEndpointFor(
      'meta/all/division/list'
    );
    this.districtUrl = this.applicationConfigService.getEndpointFor(
      'meta/all/district/list'
    );
    this.thanaUrl =
      this.applicationConfigService.getEndpointFor('meta/all/thana');
    this.postOfficeUrl = this.applicationConfigService.getEndpointFor(
      'meta/all/post-office'
    );
  }
  getDivisions(): Observable<string[]> {
    return this.http.get<string[]>(this.divisionUrl);
  }
  getDistricts(): Observable<string[]> {
    return this.http.get<string[]>(this.districtUrl);
  }

  getThanas(district: string): Observable<AddressResponse> {
    const params = new HttpParams().set('pageSize', '-1');
    return this.http.get<AddressResponse>(`${this.thanaUrl}/${district}`, {
      params,
    });
  }

  getPostOffices(thana: string): Observable<AddressResponse> {
    const params = new HttpParams().set('pageSize', '-1');
    return this.http.get<AddressResponse>(`${this.postOfficeUrl}/${thana}`, {
      params,
    });
  }
  getDistrictListunderDivision(Division: string) {
    const params = new HttpParams().set('pageSize', '-1');
    return this.http.get<string[]>(`${this.districtUrl}/${Division}`, {
      params,
    });
  }
}
