import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { createRequestOption } from 'src/app/core/request/request-util';
import { isPresent } from 'src/app/core/util/operator';
import { CommonService } from 'src/app/shared/services/common.service';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { IMerchantTransactionFeature } from './merchant-transaction-feature.model';

export type PartialUpdateMerchantTransactionFeature = Partial<IMerchantTransactionFeature> & Pick<IMerchantTransactionFeature, 'transactionFeatureCode'>;

export type EntityResponseType = HttpResponse<IMerchantTransactionFeature>;
export type EntityArrayResponseType = HttpResponse<IMerchantTransactionFeature[]>;

@Injectable({ providedIn: 'root' })
export class MerchantTransactionFeatureService {
  protected resourceUrl = 'assets/demo/data/transaction-type.json';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('merchant-charge-and-fee/transaction-feature');
  }

  create(data: IMerchantTransactionFeature, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/merchant-charge-and-fee/transaction-feature/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_FEATURE,
      remarks: 'ADD_TRANSACTION_FEATURE'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IMerchantTransactionFeature>(`${this.resourceUrl}/save`, transactionFeature, { observe: 'response' });
  }

  update(data: IMerchantTransactionFeature, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/merchant-charge-and-fee/transaction-feature/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_FEATURE,
      remarks: 'EDIT_TRANSACTION_FEATURE'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IMerchantTransactionFeature>(
    //   `${this.resourceUrl}/edit`,
    //   transactionFeature,
    //   { observe: 'response' }
    // );
  }

  partialUpdate(transactionFeature: PartialUpdateMerchantTransactionFeature): Observable<EntityResponseType> {
    return this.http.patch<IMerchantTransactionFeature>(
      `${this.resourceUrl}/${this.getMerchantTransactionFeatureIdentifier(transactionFeature)}`,
      transactionFeature,
      { observe: 'response' }
    );
  }

  find(code: string): Observable<EntityResponseType> {
    return this.http.get<IMerchantTransactionFeature>(`${this.resourceUrl}/details/featureCode/${code}`, { observe: 'response' });
  }

  query(params?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(params);
    return this.http.get<IMerchantTransactionFeature[]>(`${this.resourceUrl}/all?${options}`);
  }

  getFeatureCodeDropDown() {
    const api = this.applicationConfigService.getEndpointFor(`merchant-charge-and-fee/transaction-config/transaction-feature-list`);
    return this.http.get(api);
  }

  queryByCategory(categoryCode: any): Observable<any> {
    return this.http.get<IMerchantTransactionFeature[]>(`${this.resourceUrl}/list/${categoryCode}`, { observe: 'response' });
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getMerchantTransactionFeatureIdentifier(transactionFeature: Pick<IMerchantTransactionFeature, 'transactionFeatureCode'>): any {
    return transactionFeature.transactionFeatureCode;
  }

  compareMerchantTransactionFeature(o1: Pick<IMerchantTransactionFeature, 'transactionFeatureCode'> | null, o2: Pick<IMerchantTransactionFeature, 'transactionFeatureCode'> | null): boolean {
    return o1 && o2 ? this.getMerchantTransactionFeatureIdentifier(o1) === this.getMerchantTransactionFeatureIdentifier(o2) : o1 === o2;
  }

  addMerchantTransactionFeatureToCollectionIfMissing<Type extends Pick<IMerchantTransactionFeature, 'transactionFeatureCode'>>(
    transactionFeatureCollection: Type[],
    ...transactionFeaturesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const transactionFeatures: Type[] = transactionFeaturesToCheck.filter(isPresent);
    if (transactionFeatures.length > 0) {
      const transactionFeatureCollectionIdentifiers = transactionFeatureCollection.map(
        transactionFeatureItem => this.getMerchantTransactionFeatureIdentifier(transactionFeatureItem)!
      );
      const transactionFeaturesToAdd = transactionFeatures.filter(transactionFeatureItem => {
        const transactionFeatureIdentifier = this.getMerchantTransactionFeatureIdentifier(transactionFeatureItem);
        if (transactionFeatureCollectionIdentifiers.includes(transactionFeatureIdentifier)) {
          return false;
        }
        transactionFeatureCollectionIdentifiers.push(transactionFeatureIdentifier);
        return true;
      });
      return [...transactionFeaturesToAdd, ...transactionFeatureCollection];
    }
    return transactionFeatureCollection;
  }

  getMerchantTransactionFeatureCodeDropDown() {
    return this.http.get(this.resourceUrl);
  }
}
