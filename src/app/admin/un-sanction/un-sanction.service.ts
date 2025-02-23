import { Injectable } from '@angular/core';
import { IUNSanctionedUser } from './un-sanction.model';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class UnSanctionService {
  protected resourceUrl: string;
  protected requestUrl: string;
  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/un-sanction');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('user/un-sanction');
  }

  saveUnSanctionInfo(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrl, data);
  }
}
