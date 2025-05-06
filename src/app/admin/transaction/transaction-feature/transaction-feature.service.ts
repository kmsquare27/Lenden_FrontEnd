import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { createRequestOption } from 'src/app/core/request/request-util';
import { isPresent } from 'src/app/core/util/operator';
import {
  ITransactionFeature,
  NewTransactionFeature,
} from './transaction-feature.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

export type PartialUpdateTransactionFeature = Partial<ITransactionFeature> &
  Pick<ITransactionFeature, 'transactionFeatureCode'>;

export type EntityResponseType = HttpResponse<ITransactionFeature>;
export type EntityArrayResponseType = HttpResponse<ITransactionFeature[]>;

@Injectable({ providedIn: 'root' })
export class TransactionFeatureService {
  protected resourceUrl = 'assets/demo/data/transaction-type.json';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'charge-and-fee/transaction-feature'
    );
  }

  create(
    data: ITransactionFeature,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/transaction-feature/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_FEATURE,
      remarks: 'ADD_TRANSACTION_FEATURE',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(
    data: ITransactionFeature,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/transaction-feature/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_FEATURE,
      remarks: 'EDIT_TRANSACTION_FEATURE',
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<ITransactionFeature>(
    //   `${this.resourceUrl}/edit`,
    //   transactionFeature,
    //   { observe: 'response' }
    // );
  }

  partialUpdate(
    transactionFeature: PartialUpdateTransactionFeature
  ): Observable<EntityResponseType> {
    return this.http.patch<ITransactionFeature>(
      `${this.resourceUrl}/${this.getTransactionFeatureIdentifier(
        transactionFeature
      )}`,
      transactionFeature,
      { observe: 'response' }
    );
  }

  find(code: string): Observable<EntityResponseType> {
    return this.http.get<ITransactionFeature>(
      `${this.resourceUrl}/details/featureCode/${code}`,
      { observe: 'response' }
    );
  }

  query(params?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(params);
    return this.http.get<ITransactionFeature[]>(
      `${this.resourceUrl}/all?${options}`
    );
  }

  queryByCategory(categoryCode: any): Observable<any> {
    return this.http.get<ITransactionFeature[]>(
      `${this.resourceUrl}/list/${categoryCode}`,
      { observe: 'response' }
    );
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }

  getTransactionFeatureIdentifier(
    transactionFeature: Pick<ITransactionFeature, 'transactionFeatureCode'>
  ): any {
    return transactionFeature.transactionFeatureCode;
  }

  compareTransactionFeature(
    o1: Pick<ITransactionFeature, 'transactionFeatureCode'> | null,
    o2: Pick<ITransactionFeature, 'transactionFeatureCode'> | null
  ): boolean {
    return o1 && o2
      ? this.getTransactionFeatureIdentifier(o1) ===
          this.getTransactionFeatureIdentifier(o2)
      : o1 === o2;
  }

  addTransactionFeatureToCollectionIfMissing<
    Type extends Pick<ITransactionFeature, 'transactionFeatureCode'>
  >(
    transactionFeatureCollection: Type[],
    ...transactionFeaturesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const transactionFeatures: Type[] =
      transactionFeaturesToCheck.filter(isPresent);
    if (transactionFeatures.length > 0) {
      const transactionFeatureCollectionIdentifiers =
        transactionFeatureCollection.map(
          (transactionFeatureItem) =>
            this.getTransactionFeatureIdentifier(transactionFeatureItem)!
        );
      const transactionFeaturesToAdd = transactionFeatures.filter(
        (transactionFeatureItem) => {
          const transactionFeatureIdentifier =
            this.getTransactionFeatureIdentifier(transactionFeatureItem);
          if (
            transactionFeatureCollectionIdentifiers.includes(
              transactionFeatureIdentifier
            )
          ) {
            return false;
          }
          transactionFeatureCollectionIdentifiers.push(
            transactionFeatureIdentifier
          );
          return true;
        }
      );
      return [...transactionFeaturesToAdd, ...transactionFeatureCollection];
    }
    return transactionFeatureCollection;
  }

  getTransactionFeatureCodeDropDown() {
    return this.http.get(this.resourceUrl);
  }
}
