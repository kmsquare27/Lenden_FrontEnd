import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { createRequestOption } from 'src/app/core/request/request-util';
import { isPresent } from 'src/app/core/util/operator';
import {
  IAutoPayPolicy,
  IAutoPayPolicyFilter,
  NewAutoPayPolicy,
} from './auto-pay-policy.model';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

export type PartialUpdateAutoPayPolicy = Partial<IAutoPayPolicy> &
  Pick<IAutoPayPolicy, 'id'>;

export type EntityResponseType = HttpResponse<IAutoPayPolicy>;
export type EntityArrayResponseType = HttpResponse<IAutoPayPolicy[]>;

@Injectable({ providedIn: 'root' })
export class AutoPayPolicyService {
  protected resourceUrl = 'assets/demo/data/auto-pay-policy.json';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'charge-and-fee/auto-pay-policy'
    );
  }

  create(
    data: NewAutoPayPolicy,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/auto-pay-policy/add',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_CATEGORY,
      remarks: 'ADD_AUTO_PAY_POLICY',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(
    data: IAutoPayPolicy,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/auto-pay-policy/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_CATEGORY,
      remarks: 'EDIT_AUTO_PAY_POLICY',
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IAutoPayPolicy>(
    //   `${this.resourceUrl}/edit`,
    //   AutoPayPolicy,
    //   { observe: 'response' }
    // );
  }

  partialUpdate(
    AutoPayPolicy: PartialUpdateAutoPayPolicy
  ): Observable<EntityResponseType> {
    return this.http.patch<IAutoPayPolicy>(
      `${this.resourceUrl}/${this.getAutoPayPolicyIdentifier(AutoPayPolicy)}`,
      AutoPayPolicy,
      { observe: 'response' }
    );
  }

  find(code: string): Observable<EntityResponseType> {
    return this.http.get<IAutoPayPolicy>(
      `${this.resourceUrl}/details/${code}`,
      { observe: 'response' }
    );
  }

  query(query?: IAutoPayPolicyFilter): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<IAutoPayPolicy[]>(
      `${this.resourceUrl}/all?${options}`
    );
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }

  getAutoPayPolicyIdentifier(
    AutoPayPolicy: Pick<IAutoPayPolicy, 'id'>
  ): number {
    return AutoPayPolicy.id;
  }

  compareAutoPayPolicy(
    o1: Pick<IAutoPayPolicy, 'id'> | null,
    o2: Pick<IAutoPayPolicy, 'id'> | null
  ): boolean {
    return o1 && o2
      ? this.getAutoPayPolicyIdentifier(o1) ===
          this.getAutoPayPolicyIdentifier(o2)
      : o1 === o2;
  }

  addAutoPayPolicyToCollectionIfMissing<
    Type extends Pick<IAutoPayPolicy, 'id'>
  >(
    AutoPayPolicyCollection: Type[],
    ...transactionCategoriesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const transactionCategories: Type[] =
      transactionCategoriesToCheck.filter(isPresent);
    if (transactionCategories.length > 0) {
      const AutoPayPolicyCollectionIdentifiers = AutoPayPolicyCollection.map(
        (AutoPayPolicyItem) =>
          this.getAutoPayPolicyIdentifier(AutoPayPolicyItem)!
      );
      const transactionCategoriesToAdd = transactionCategories.filter(
        (AutoPayPolicyItem) => {
          const AutoPayPolicyIdentifier =
            this.getAutoPayPolicyIdentifier(AutoPayPolicyItem);
          if (
            AutoPayPolicyCollectionIdentifiers.includes(AutoPayPolicyIdentifier)
          ) {
            return false;
          }
          AutoPayPolicyCollectionIdentifiers.push(AutoPayPolicyIdentifier);
          return true;
        }
      );
      return [...transactionCategoriesToAdd, ...AutoPayPolicyCollection];
    }
    return AutoPayPolicyCollection;
  }

  getAutoPayPolicyCodeDropDown() {
    return this.http.get(this.resourceUrl);
  }
}
