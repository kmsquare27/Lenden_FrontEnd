import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { BASE_URL, UserType } from 'src/app/shared/common/common.constant';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import * as moment from 'moment';

@Injectable({
  providedIn: 'root',
})
export class DsrRegistrationService {
  protected requestUrl: string;
  protected resourceUrl: string;
  protected resourceUrlDistributor: string;
  protected basedropdownUrl: string;
  private result: any = null;

  constructor(
    protected http: HttpClient,

    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/onboard');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('user/onboard');
    this.resourceUrlDistributor = this.applicationConfigService.getEndpointFor(
      'user/list/distributor'
    );
    this.basedropdownUrl =
      this.applicationConfigService.getEndpointFor('meta/dropdown');
  }
  getDropdownData(dropdownType: string) {
    console.log('calling drop down data');
    const url = `${this.basedropdownUrl}?dropdownType=${dropdownType}`;
    return this.http.get(url);
  }

  getDistributorList(): Observable<any> {
    return this.http.get<any>(this.resourceUrlDistributor);
  }
  onSubmit(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrl, data);
  }

  exportDSROnboardingTemplate(): Observable<any> {
    return this.http.get(
      `${this.resourceUrl}/bulk/demo/export?userType=${UserType.DSR}`,
      { responseType: 'arraybuffer' }
    );
  }

  bulkDSROnboarding(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/bulk?userType=${UserType.DSR}`,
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

  updateDsr(
    walletNo: string,
    changedData: any,
    origData: any
  ): Observable<any> {
    const nid = origData.ekycData?.nid || '';
    const fullName = origData.ekycData?.fullName || '';
    const dob = origData.ekycData?.dob
      ? moment(origData.ekycData.dob).format('YYYY-MM-DD')
      : '';

    const getChangedFieldsDescription = (changedData: any): string => {
      const changes: string[] = [];

      const traverse = (obj: any, path: string[] = []) => {
        Object.keys(obj).forEach((key) => {
          const currentPath = [...path, key];
          const value = obj[key];
          if (
            typeof value === 'object' &&
            value !== null &&
            !Array.isArray(value)
          ) {
            traverse(value, currentPath);
          } else {
            const originalValue = currentPath.reduce(
              (acc, part) => acc?.[part],
              origData
            );

            // Only include if the value has changed
            if (JSON.stringify(value) !== JSON.stringify(originalValue)) {
              const fieldName = key
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, (str) => str.toUpperCase());
              changes.push(
                `${fieldName}: ${value} (Previous: ${originalValue ?? ' '})`
              );
            }
          }
        });
      };

      if (changedData) traverse(changedData);
      return changes.join(', ');
    };

    const changedFields = getChangedFieldsDescription(changedData);
    const displayData = {
      walletNo,
      nid,
      fullName,
      dob,
      ...(changedFields && { changes: changedFields }),
    };

    const payload = {
      data: changedData,
      displayData: JSON.stringify(displayData),
      remarksDetails: 'DSR information updated',
      url: `/api/v1/user/users/${walletNo}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.UPDATE_DSR,
      remarks: FeatureCodeEnum.UPDATE_DSR,
    };

    return this.tempRequestService.makeRequest(payload);
  }

  private getDisplayData(walletNo: string, changedData: any): string {
    const changes = this.getChangedFieldsDescription(changedData);
    return `Wallet No: ${walletNo}${changes ? `; Changes: ${changes}` : ''}`;
  }

  private getChangedFieldsDescription(changedData: any): string {
    const changes: string[] = [];
    const traverse = (obj: any, path: string[] = []) => {
      Object.keys(obj).forEach((key) => {
        const currentPath = [...path, key];
        const value = obj[key];
        if (
          typeof value === 'object' &&
          value !== null &&
          !Array.isArray(value)
        ) {
          traverse(value, currentPath);
        } else {
          const fieldName = key
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, (str) => str.toUpperCase());
          changes.push(`${fieldName}: ${value}`);
        }
      });
    };

    if (changedData) traverse(changedData);
    return changes.join(', ');
  }
}
