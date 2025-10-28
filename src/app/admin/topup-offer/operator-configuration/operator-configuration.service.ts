import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

/**
 * Operator Configuration Service
 *
 * Implements the same pattern as TopupOfferService with:
 * - Single URL endpoint for create/update operations using tempRequestService
 * - Enum-based request maker with FeatureCodeEnum for operation differentiation
 * - Structured payload with data, displayData, remarksDetails for audit trail
 * - Standard GET operations for listing and querying configurations
 */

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

    this.requestUrl = this.applicationConfigService.getRequestUrlFor(
      'payment/operator-configuration/create-or-update'
    );
  }

  findAllOperatorConfigurations(query?: any): Observable<any> {
    // Check if resourceUrl is valid
    if (!this.resourceUrl) {
      console.error('ResourceUrl is null or undefined!');
      return throwError(() => new Error('Resource URL not configured'));
    }

    const options: any = this.commonService.toQueryString(query) ?? '';
    const finalUrl = `${this.resourceUrl}?${options}`;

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

  findOperatorConfiguration(id: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }

  queryOperatorConfigurations(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}?${options}`, {
      observe: 'response',
    });
  }

  /**
   * Create a new operator configuration following the topup offer pattern
   * Uses tempRequestService with enum-based request maker for single URL endpoint
   * @param data - The actual configuration data
   * @param displayData - Human-readable data for display purposes
   * @param remarksDetails - Detailed remarks for audit trail
   * @returns Observable with the request result
   */
  createOperatorConfiguration(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data: JSON.stringify(data),
      displayData: JSON.stringify(displayData),
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_OPERATOR_CONFIGURATION,
      remarks: FeatureCodeEnum.ADD_OPERATOR_CONFIGURATION,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  /**
   * Update an existing operator configuration following the topup offer pattern
   * Uses tempRequestService with enum-based request maker for single URL endpoint
   * @param data - The actual configuration data with id for update
   * @param displayData - Human-readable data for display purposes
   * @param remarksDetails - Detailed remarks for audit trail
   * @returns Observable with the request result
   */
  updateOperatorConfiguration(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data: JSON.stringify(data),
      displayData: JSON.stringify(displayData),
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_OPERATOR_CONFIGURATION,
      remarks: FeatureCodeEnum.EDIT_OPERATOR_CONFIGURATION,
    };
    return this.tempRequestService.makeRequest(payload);
  }
}
