import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { PasswordPolicy } from './password-policy.model';
import { PasswordRestriction } from './password-policy.model';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { RestrictedPassword } from './password-policy.model';

@Injectable({
  providedIn: 'root',
})
export class PasswordPolicyService {
  protected restrictpasswordlist: string;
  protected passwordpolicylist: string;

  constructor(
    private http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService
  ) {
    this.restrictpasswordlist = this.applicationConfigService.getEndpointFor(
      'user/restricted-password/list'
    );
    this.passwordpolicylist = this.applicationConfigService.getEndpointFor(
      'user/password-policy/list'
    );
  }

  getRestrictions(): PasswordRestriction {
    return {
      minLength: 8,
      maxLength: 16,
      requireUppercase: true,
      requireLowercase: true,
      requireNumber: true,
      requireSpecialChar: true,
    };
  }

  getPasswordPolicy(): Observable<PasswordPolicy> {
    return this.http.get<PasswordPolicy>(this.passwordpolicylist);
  }

  submitPasswordRestriction(data: {
    password: string;
    platformType: number;
    active: boolean;
  }) {
    const prepareData = {
      ...data,
      platformType: Number(data?.platformType),
    };
    console.log(prepareData);
    const payload = {
      data: prepareData,
      displayData: JSON.stringify(prepareData),
      remarksDetails: JSON.stringify(prepareData),
      url: '/api/v1/user/restricted-password/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.PASSWORD_RESTRICTION,
      remarks: 'SET_PASSWORD_RESTRICTION',
    };
    console.log(payload, 'payload of password restriction');
    return this.tempRequestService.makeRequest(payload);
  }

  getRestrictedPasswords(): Observable<RestrictedPassword[]> {
    return this.http.get<RestrictedPassword[]>(this.restrictpasswordlist);
  }

  updatePasswordRestriction(data: {
    password: string;
    platformType: number;
    active: boolean;
  }) {
    const prepareData = {
      ...data,
      platformType: Number(data?.platformType),
    };

    const payload = {
      data: prepareData,
      displayData: JSON.stringify(prepareData),
      remarksDetails: JSON.stringify(prepareData),
      url: '/api/v1/user/restricted-password/update',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.PASSWORD_RESTRICTION_UPDATE,
      remarks: 'UPDATE_PASSWORD_RESTRICTION',
    };

    return this.tempRequestService.makeRequest(payload);
  }
  submitPasswordPolicy(data: {
    platformType: number;
    maxRepeatedPasswords: number;
    minPasswordChangePeriod: number;
    maxFailedAttempts: number;
    isActive: boolean;
  }) {
    const prepareData = {
      ...data,
      platformType: Number(data?.platformType),
      isActive: Boolean(data?.isActive),
    };
    console.log(prepareData);

    const payload = {
      data: prepareData,
      displayData: JSON.stringify(prepareData),
      remarksDetails: JSON.stringify(prepareData),
      url: '/api/v1/user/password-policy/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.PASSWORD_POLICY,
      remarks: 'PASSWORD_POLICY',
    };
    console.log(payload);

    return this.tempRequestService.makeRequest(payload);
  }
  updatePasswordPolicy(data: {
    platformType: number;
    maxRepeatPasswords: number;
    minPasswordChangePeriod: number;
    maxFailedAttempts: number;
    isActive: boolean;
  }) {
    const prepareData = {
      ...data,
      platformType: Number(data?.platformType),
      maxRepeatPasswords: Number(data?.maxRepeatPasswords),
      minPasswordChangePeriod: Number(data?.minPasswordChangePeriod),
      maxFailedAttempts: Number(data?.maxFailedAttempts),
    };
    console.log(prepareData);

    const payload = {
      data: prepareData,
      displayData: JSON.stringify(prepareData),
      remarksDetails: JSON.stringify(prepareData),
      url: '/api/v1/user/password-policy/update',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.PASSWORD_POLICY_UPDATE,
      remarks: 'UPDATE_PASSWORD_POLICY',
    };
    console.log(payload);

    return this.tempRequestService.makeRequest(payload);
  }
}
