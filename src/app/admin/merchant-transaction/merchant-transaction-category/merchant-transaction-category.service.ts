import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { createRequestOption } from 'src/app/core/request/request-util';
import { isPresent } from 'src/app/core/util/operator';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { IMerchantTransactionCategory, IMerchantTransactionCategoryFilter, NewMerchantTransactionCategory } from './merchant-transaction-category.model';

export type PartialUpdateMerchantTransactionCategory = Partial<IMerchantTransactionCategory> & Pick<IMerchantTransactionCategory, 'id'>;

export type EntityResponseType = HttpResponse<IMerchantTransactionCategory>;
export type EntityArrayResponseType = HttpResponse<IMerchantTransactionCategory[]>;

@Injectable({ providedIn: 'root' })
export class MerchantTransactionCategoryService {
  protected resourceUrl = 'assets/demo/data/transaction-category.json';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('merchant-charge-and-fee/transaction-category');
  }


  create(data: NewMerchantTransactionCategory, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/merchant-charge-and-fee/transaction-category/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_CATEGORY,
      remarks: 'ADD_TRANSACTION_CATEGORY'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IMerchantTransactionCategory>(`${this.resourceUrl}/save`, transactionCategory, { observe: 'response' });
  }

  update(data: IMerchantTransactionCategory, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/merchant-charge-and-fee/transaction-category/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_CATEGORY,
      remarks: 'EDIT_TRANSACTION_CATEGORY'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IMerchantTransactionCategory>(
    //   `${this.resourceUrl}/edit`,
    //   transactionCategory,
    //   { observe: 'response' }
    // );
  }

  partialUpdate(transactionCategory: PartialUpdateMerchantTransactionCategory): Observable<EntityResponseType> {
    return this.http.patch<IMerchantTransactionCategory>(
      `${this.resourceUrl}/${this.getMerchantTransactionCategoryIdentifier(transactionCategory)}`,
      transactionCategory,
      { observe: 'response' }
    );
  }

  find(code: string): Observable<EntityResponseType> {
    return this.http.get<IMerchantTransactionCategory>(`${this.resourceUrl}/details/categoryCode/${code}`, { observe: 'response' });
  }

  query(query?: IMerchantTransactionCategoryFilter): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<IMerchantTransactionCategory[]>(`${this.resourceUrl}/all?${options}`);
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getMerchantTransactionCategoryIdentifier(transactionCategory: Pick<IMerchantTransactionCategory, 'id'>): number {
    return transactionCategory.id;
  }

  compareMerchantTransactionCategory(o1: Pick<IMerchantTransactionCategory, 'id'> | null, o2: Pick<IMerchantTransactionCategory, 'id'> | null): boolean {
    return o1 && o2 ? this.getMerchantTransactionCategoryIdentifier(o1) === this.getMerchantTransactionCategoryIdentifier(o2) : o1 === o2;
  }

  addMerchantTransactionCategoryToCollectionIfMissing<Type extends Pick<IMerchantTransactionCategory, 'id'>>(
    transactionCategoryCollection: Type[],
    ...transactionCategoriesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const transactionCategories: Type[] = transactionCategoriesToCheck.filter(isPresent);
    if (transactionCategories.length > 0) {
      const transactionCategoryCollectionIdentifiers = transactionCategoryCollection.map(
        transactionCategoryItem => this.getMerchantTransactionCategoryIdentifier(transactionCategoryItem)!
      );
      const transactionCategoriesToAdd = transactionCategories.filter(transactionCategoryItem => {
        const transactionCategoryIdentifier = this.getMerchantTransactionCategoryIdentifier(transactionCategoryItem);
        if (transactionCategoryCollectionIdentifiers.includes(transactionCategoryIdentifier)) {
          return false;
        }
        transactionCategoryCollectionIdentifiers.push(transactionCategoryIdentifier);
        return true;
      });
      return [...transactionCategoriesToAdd, ...transactionCategoryCollection];
    }
    return transactionCategoryCollection;
  }

  getMerchantTransactionCategoryCodeDropDown() {
    const query = new IMerchantTransactionCategoryFilter(0, -1);
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<IMerchantTransactionCategory[]>(`${this.resourceUrl}/all?${options}`);
  }
}
