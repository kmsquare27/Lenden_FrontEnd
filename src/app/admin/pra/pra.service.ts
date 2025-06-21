import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { BASE_URL, UserType } from 'src/app/shared/common/common.constant';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import * as moment from 'moment';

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
  updatePra(data: any, originalData: any): Observable<any> {
    const walletNo = originalData.phoneNo || '';
    const nid = originalData.ekycData?.nid || '';
    const fullName = originalData.ekycData?.fullName || '';
    const dob = originalData.ekycData?.dob
      ? moment(originalData.ekycData.dob).format('YYYY-MM-DD')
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
              originalData
            );

            const fieldName = key
              .replace(/([A-Z])/g, ' $1')
              .replace(/^./, (str) => str.toUpperCase());
            changes.push(
              `${fieldName}: ${value} (Previous: ${originalValue ?? ' '})`
            );
          }
        });
      };

      if (changedData) traverse(changedData);
      return changes.join(', ');
    };

    const changedFields = getChangedFieldsDescription(data);
    const displayData =
      `Wallet No: ${walletNo}, NID: ${nid}, Name: ${fullName}, DOB: ${dob}` +
      (changedFields ? `; Changes: ${changedFields}` : '');
    const payload = {
      data,
      displayData: JSON.stringify(displayData),
      remarksDetails: 'PRA User Infromation Updated',
      url: `/api/v1/user/users/${walletNo}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.UPDATE_PRA,
      remarks: FeatureCodeEnum.UPDATE_PRA,
    };

    return this.tempRequestService.makeRequest(payload);
  }
}
