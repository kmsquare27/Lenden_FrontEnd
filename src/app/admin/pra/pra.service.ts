import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { UserType } from 'src/app/shared/common/common.constant';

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
}
