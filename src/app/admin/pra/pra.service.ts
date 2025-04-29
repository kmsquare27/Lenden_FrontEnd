import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { BASE_URL, UserType } from 'src/app/shared/common/common.constant';

@Injectable({
  providedIn: 'root',
})
export class PraService {
  protected onBoardRequestUrl: string;

  constructor(
    protected http: HttpClient,

    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.onBoardRequestUrl =
      this.applicationConfigService.getEndpointFor('user/onboard');
  }
  onSubmit(data: any): Observable<any> {
    console.log('submitting in service');
    return this.http.post<any>(this.onBoardRequestUrl, data);
  }

  exportPRAOnboardingTemplate(): Observable<any> {
    return this.http.get(
      `${this.onBoardRequestUrl}/bulk/demo/export?userType=${UserType.RETAIL_MERCHANT}`,
      { responseType: 'arraybuffer' }
    );
  }
  bulkPRAOnboarding(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.onBoardRequestUrl}/bulk?userType=${UserType.RETAIL_MERCHANT}`,
      payload
    );
  }

  downloadBulkResult(url: string, token: string): Observable<any> {
    const baseUrl = BASE_URL;
    const fullUrl = baseUrl + url;
    return this.http.get(fullUrl, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
