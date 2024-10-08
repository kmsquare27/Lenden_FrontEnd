import { HttpResponse, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { createRequestOption } from 'src/app/core/request/request-util';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { isPresent } from 'src/app/core/util/operator';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { IBillingIntegration, NewBillingIntegration } from './billing-integration.model';

export type PartialUpdateRole = Partial<IBillingIntegration> & Pick<IBillingIntegration, 'id'>;

export type EntityResponseType = HttpResponse<IBillingIntegration>;
export type EntityArrayResponseType = HttpResponse<IBillingIntegration[]>;

@Injectable({
  providedIn: 'root'
})
export class BillingIntegrationService {

  protected resourceUrl = 'assets/demo/data/billingIntegrations.json';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('payment/biller-integration');
  }

  create(billingIntegration: NewBillingIntegration, displayData: any, remarksDetails: any): Observable<EntityResponseType> {
    const payload = {
      data: billingIntegration,
      displayData,
      remarksDetails,
      url: '/api/v1/payment/biller-integration/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_BILLING_INTEGRATION,
      remarks: 'ADD_BILLING_INTEGRATION'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IBillingIntegration>(`${this.resourceUrl}/save`, billingIntegration, { observe: 'response' });
  }

  update(billingIntegration: IBillingIntegration, displayData: any, remarksDetails: any): Observable<EntityResponseType> {
    const payload = {
      data: billingIntegration,
      displayData,
      remarksDetails,
      url: '/api/v1/payment/biller-integration/edit',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_BILLING_INTEGRATION,
      remarks: 'EDIT_BILLING_INTEGRATION'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.put<IBillingIntegration>(`${this.resourceUrl}/${this.getRoleIdentifier(billingIntegration)}`, billingIntegration, { observe: 'response' });
  }

  featureList(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor('payment/bill-provider/biller/feature');
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  partialUpdate(billingIntegration: PartialUpdateRole): Observable<EntityResponseType> {
    return this.http.patch<IBillingIntegration>(`${this.resourceUrl}/${this.getRoleIdentifier(billingIntegration)}`, billingIntegration, { observe: 'response' });
  }

  find(aggregatorCode: any, featureCode: any): Observable<any> {
    return this.http.get<IBillingIntegration>(`${this.resourceUrl}/individual/${featureCode}/${aggregatorCode}`, { observe: 'response' });
  }

  query(query?: any): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getRoleIdentifier(billingIntegration: Pick<IBillingIntegration, 'id'>): string {
    return billingIntegration.id;
  }

  compareRole(o1: Pick<IBillingIntegration, 'id'> | null, o2: Pick<IBillingIntegration, 'id'> | null): boolean {
    return o1 && o2 ? this.getRoleIdentifier(o1) === this.getRoleIdentifier(o2) : o1 === o2;
  }

  addRoleToCollectionIfMissing<Type extends Pick<IBillingIntegration, 'id'>>(
    billingIntegrationCollection: Type[],
    ...billingIntegrationsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const billingIntegrations: Type[] = billingIntegrationsToCheck.filter(isPresent);
    if (billingIntegrations.length > 0) {
      const billingIntegrationCollectionIdentifiers = billingIntegrationCollection.map(billingIntegrationItem => this.getRoleIdentifier(billingIntegrationItem)!);
      const billingIntegrationsToAdd = billingIntegrations.filter(billingIntegrationItem => {
        const billingIntegrationIdentifier = this.getRoleIdentifier(billingIntegrationItem);
        if (billingIntegrationCollectionIdentifiers.includes(billingIntegrationIdentifier)) {
          return false;
        }
        billingIntegrationCollectionIdentifiers.push(billingIntegrationIdentifier);
        return true;
      });
      return [...billingIntegrationsToAdd, ...billingIntegrationCollection];
    }
    return billingIntegrationCollection;
  }
}
