import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { BASE_URL, UserType } from 'src/app/shared/common/common.constant';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import * as moment from 'moment';

@Injectable({
  providedIn: 'root',
})
export class AgentRegistrationService {
  protected requestUrl: string;
  protected resourceUrl: string;
  protected resourceUrlDistributor: string;
  protected resourceUrlDSR: string;
  protected basedropdownUrl: string;
  protected basebankUrl: string;
  protected bankBranchUrl: string;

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
    this.resourceUrlDSR = this.applicationConfigService.getEndpointFor(
      'user/list/distributor'
    );
    this.basedropdownUrl =
      this.applicationConfigService.getEndpointFor('meta/dropdown');
    this.basebankUrl =
      this.applicationConfigService.getEndpointFor('meta/bank/list');
    this.bankBranchUrl =
      this.applicationConfigService.getEndpointFor('meta/branches/list');
  }
  getDropdownData(dropdownType: string) {
    const url = `${this.basedropdownUrl}?dropdownType=${dropdownType}`;
    return this.http.get(url);
  }
  getBankList(): Observable<any> {
    console.log('Fetching bank list data');
    return this.http.get<any>(this.basebankUrl);
  }
  getBranches(bankName: string): Observable<any> {
    const fullUrl = `${this.bankBranchUrl}/${encodeURIComponent(bankName)}`;
    return this.http.get<any>(fullUrl);
  }
  getDistributorList(): Observable<any> {
    return this.http.get<any>(this.resourceUrlDistributor);
  }
  getDSRList(distributorWalletNo: string): Observable<any> {
    console.log('Selected Distributor Wallet No:', distributorWalletNo);
    const endpoint = `${this.resourceUrlDSR}/${distributorWalletNo}/dsrs`;
    return this.http.get<any>(endpoint);
  }

  onSubmit(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrl, data);
  }

  exportAgentOnboardingTemplate(): Observable<any> {
    return this.http.get(
      `${this.resourceUrl}/bulk/demo/export?userType=${UserType.AGENT}`,
      { responseType: 'arraybuffer' }
    );
  }

  bulkAgentOnboarding(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/bulk?userType=${UserType.AGENT}`,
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

  updateAgent(data: any, originalData: any): Observable<any> {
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
    const displayData = JSON.stringify({
      walletNo,
      nid,
      fullName,
      dob,
      ...(changedFields ? { changes: changedFields } : {}),
    });
    const payload = {
      data,
      displayData: JSON.stringify(displayData),
      remarksDetails: 'Customer information updated',
      url: `/api/v1/user/users/${walletNo}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.UPDATE_AGENT,
      remarks: FeatureCodeEnum.UPDATE_AGENT,
    };

    return this.tempRequestService.makeRequest(payload);
  }
}
