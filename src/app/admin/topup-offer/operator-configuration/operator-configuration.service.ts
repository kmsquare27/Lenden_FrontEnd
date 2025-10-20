import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class OperatorConfigurationService {
  resourceUrl: any;
  requestUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/operator-configuration/all'
    );

    this.requestUrl = this.applicationConfigService.getEndpointFor(
      'payment/operator-configuration/create-or-update'
    );
  }

  findAllOperatorConfigurations(query?: any): Observable<any> {
    // Check if resourceUrl is valid
    if (!this.resourceUrl) {
      console.error('ResourceUrl is null or undefined!');
      return throwError(() => new Error('Resource URL not configured'));
    }

    const finalUrl = `${this.resourceUrl}`;

    return this.http
      .get<any[]>(finalUrl, {
        observe: 'response',
      })
      .pipe(
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  createOperatorConfiguration(data: any): Observable<any> {
    return this.http.post<any>(this.requestUrl, data, {
      observe: 'response',
    });
  }

  updateOperatorConfiguration(data: any): Observable<any> {
    return this.http.post<any>(this.requestUrl, data, {
      observe: 'response',
    });
  }
}
