import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { createRequestOption } from 'src/app/core/request/request-util';
import { isPresent } from 'src/app/core/util/operator';
import { ITransactionCategory, ITransactionCategoryFilter, NewTransactionCategory } from './transaction-category.model';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

export type PartialUpdateTransactionCategory = Partial<ITransactionCategory> & Pick<ITransactionCategory, 'id'>;

export type EntityResponseType = HttpResponse<ITransactionCategory>;
export type EntityArrayResponseType = HttpResponse<ITransactionCategory[]>;

@Injectable({ providedIn: 'root' })
export class TransactionCategoryService {
  protected resourceUrl = 'assets/demo/data/transaction-category.json';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('charge-and-fee/transaction-category');
  }


  create(data: NewTransactionCategory, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/transaction-category/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_CATEGORY,
      remarks: 'ADD_TRANSACTION_CATEGORY'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<ITransactionCategory>(`${this.resourceUrl}/save`, transactionCategory, { observe: 'response' });
  }

  update(data: ITransactionCategory, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/charge-and-fee/transaction-category/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_CATEGORY,
      remarks: 'EDIT_TRANSACTION_CATEGORY'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<ITransactionCategory>(
    //   `${this.resourceUrl}/edit`,
    //   transactionCategory,
    //   { observe: 'response' }
    // );
  }

  partialUpdate(transactionCategory: PartialUpdateTransactionCategory): Observable<EntityResponseType> {
    return this.http.patch<ITransactionCategory>(
      `${this.resourceUrl}/${this.getTransactionCategoryIdentifier(transactionCategory)}`,
      transactionCategory,
      { observe: 'response' }
    );
  }

  find(code: string): Observable<EntityResponseType> {
    return this.http.get<ITransactionCategory>(`${this.resourceUrl}/details/categoryCode/${code}`, { observe: 'response' });
  }

  query(query?: ITransactionCategoryFilter): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<ITransactionCategory[]>(`${this.resourceUrl}/all?${options}`);
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getTransactionCategoryIdentifier(transactionCategory: Pick<ITransactionCategory, 'id'>): number {
    return transactionCategory.id;
  }

  compareTransactionCategory(o1: Pick<ITransactionCategory, 'id'> | null, o2: Pick<ITransactionCategory, 'id'> | null): boolean {
    return o1 && o2 ? this.getTransactionCategoryIdentifier(o1) === this.getTransactionCategoryIdentifier(o2) : o1 === o2;
  }

  addTransactionCategoryToCollectionIfMissing<Type extends Pick<ITransactionCategory, 'id'>>(
    transactionCategoryCollection: Type[],
    ...transactionCategoriesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const transactionCategories: Type[] = transactionCategoriesToCheck.filter(isPresent);
    if (transactionCategories.length > 0) {
      const transactionCategoryCollectionIdentifiers = transactionCategoryCollection.map(
        transactionCategoryItem => this.getTransactionCategoryIdentifier(transactionCategoryItem)!
      );
      const transactionCategoriesToAdd = transactionCategories.filter(transactionCategoryItem => {
        const transactionCategoryIdentifier = this.getTransactionCategoryIdentifier(transactionCategoryItem);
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

  getTransactionCategoryCodeDropDown() {
    return this.http.get(this.resourceUrl);
  }
}
