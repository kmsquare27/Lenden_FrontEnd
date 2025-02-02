import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class AddressService {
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

    // return this.http.get<string[]>(
    //   // 'http://localhost:5009/api/v1/meta/all/district/list'
    //   `http://103.191.179.211:8001/api/v1/meta/all/division/list`
    // );
  }
  getDistricts(): Observable<string[]> {
    return this.http.get<string[]>(this.districtUrl);
    // return this.http.get<string[]>(
    //   // 'http://localhost:5009/api/v1/meta/all/district/list'
    //   `http://103.191.179.211:8001/api/v1/meta/all/district/list`
    // );
  }

  getThanas(district: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.thanaUrl}/${district}`);
    // return this.http.get<string[]>(
    //   // `http://localhost:5009/api/v1/meta/all/thana/${district}`
    //   `http://103.191.179.211:8001/api/v1/meta/all/thana/${district}`
    // );
  }

  getPostOffices(thana: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.postOfficeUrl}/${thana}`);

    // return this.http.get<string[]>(
    //   // `http://localhost:5009/api/v1/meta/all/post-office/${thana}`
    //   `http://103.191.179.211:8001/api/v1/meta/all/post-office/${thana}`
    // );
  }

  getDistrictListunderDivision(Division: string) {
    console.log('from sevice function', Division);
    return this.http.get<string[]>(`${this.districtUrl}/${Division}`);
  }
}
