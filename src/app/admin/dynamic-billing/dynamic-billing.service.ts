import { HttpResponse, HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ApplicationConfigService } from "src/app/core/config/application-config.service";
import { createRequestOption } from "src/app/core/request/request-util";
import { isPresent } from "src/app/core/util/operator";
import { CommonService } from "src/app/shared/services/common.service";
import { IDynamicBilling, NewDynamicBilling } from "./dynamic-billing.model";

export type PartialUpdate = Partial<IDynamicBilling> & Pick<IDynamicBilling, 'id'>;

export type EntityResponseType = HttpResponse<IDynamicBilling>;
export type EntityArrayResponseType = HttpResponse<IDynamicBilling[]>;

@Injectable({ providedIn: 'root' })
export class DynamicBillingService {

  protected resourceUrl = 'payment/dynamic-billing-info';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) { 
    this.resourceUrl = this.applicationConfigService.getEndpointFor('payment/dynamic-billing-info');
  }

  create(dynamicBilling: NewDynamicBilling): Observable<EntityResponseType> {
    return this.http.post<IDynamicBilling>(this.resourceUrl, dynamicBilling, { observe: 'response' });
  }

  update(dynamicBilling: IDynamicBilling): Observable<EntityResponseType> {
    return this.http.put<IDynamicBilling>(`${this.resourceUrl}/${this.getIdentifier(dynamicBilling)}`, dynamicBilling, { observe: 'response' });
  }

  partialUpdate(dynamicBilling: PartialUpdate): Observable<EntityResponseType> {
    return this.http.patch<IDynamicBilling>(`${this.resourceUrl}/${this.getIdentifier(dynamicBilling)}`, dynamicBilling, { observe: 'response' });
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http.get<IDynamicBilling>(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getIdentifier(dynamicBilling: Pick<IDynamicBilling, 'id'>): string {
    return dynamicBilling.id;
  }

  compare(o1: Pick<IDynamicBilling, 'id'> | null, o2: Pick<IDynamicBilling, 'id'> | null): boolean {
    return o1 && o2 ? this.getIdentifier(o1) === this.getIdentifier(o2) : o1 === o2;
  }

  addToCollectionIfMissing<Type extends Pick<IDynamicBilling, 'id'>>(
    dynamicBillingCollection: Type[],
    ...dynamicBillingsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const dynamicBillings: Type[] = dynamicBillingsToCheck.filter(isPresent);
    if (dynamicBillings.length > 0) {
      const dynamicBillingCollectionIdentifiers = dynamicBillingCollection.map(dynamicBillingItem => this.getIdentifier(dynamicBillingItem)!);
      const dynamicBillingsToAdd = dynamicBillings.filter(dynamicBillingItem => {
        const dynamicBillingIdentifier = this.getIdentifier(dynamicBillingItem);
        if (dynamicBillingCollectionIdentifiers.includes(dynamicBillingIdentifier)) {
          return false;
        }
        dynamicBillingCollectionIdentifiers.push(dynamicBillingIdentifier);
        return true;
      });
      return [...dynamicBillingsToAdd, ...dynamicBillingCollection];
    }
    return dynamicBillingCollection;
  }
}
