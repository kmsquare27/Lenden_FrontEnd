import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { isPresent } from 'src/app/core/util/operator';
import { IRole, IRoleFilter, NewRole } from './role.model';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

export type PartialUpdateRole = Partial<IRole> & Pick<IRole, 'id'>;

export type EntityResponseType = HttpResponse<IRole>;
export type EntityArrayResponseType = HttpResponse<IRole[]>;

@Injectable({ providedIn: 'root' })
export class RoleService {
  protected resourceUrl = 'assets/demo/data/roles.json';

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('admin/role')
  }

  create(role: NewRole, displayData: any, remarksDetails: any): Observable<EntityResponseType> {
    const payload = {
      data: role,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/role/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_ROLE,
      remarks: 'ADD_ROLE'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IRole>(`${this.resourceUrl}/create`, role, { observe: 'response' });
  }

  update(role: IRole, displayData: any, remarksDetails: any): Observable<EntityResponseType> {
    const payload = {
      data: role,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/role/update/' + role.id,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_ROLE,
      remarks: 'EDIT_ROLE'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<IRole>(`${this.resourceUrl}/update/${this.getRoleIdentifier(role)}`, role, { observe: 'response' });
  }

  partialUpdate(role: PartialUpdateRole): Observable<EntityResponseType> {
    return this.http.patch<IRole>(`${this.resourceUrl}/update/${this.getRoleIdentifier(role)}`, role, { observe: 'response' });
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http.get<IRole>(`${this.resourceUrl}/list/${id}`, { observe: 'response' });
  }

  query(req?: IRoleFilter): Observable<any[]> {
    const options: any = this.commonService.toQueryString(req);
    return this.http.get<IRole[]>(`${this.resourceUrl}/list?${options}`);
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.get(`${this.resourceUrl}/delete/${id}`, { observe: 'response' });
  }

  getRoleIdentifier(role: Pick<IRole, 'id'>): string {
    return role.id;
  }

  compareRole(o1: Pick<IRole, 'id'> | null, o2: Pick<IRole, 'id'> | null): boolean {
    return o1 && o2 ? this.getRoleIdentifier(o1) === this.getRoleIdentifier(o2) : o1 === o2;
  }

  addRoleToCollectionIfMissing<Type extends Pick<IRole, 'id'>>(
    roleCollection: Type[],
    ...rolesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const roles: Type[] = rolesToCheck.filter(isPresent);
    if (roles.length > 0) {
      const roleCollectionIdentifiers = roleCollection.map(roleItem => this.getRoleIdentifier(roleItem)!);
      const rolesToAdd = roles.filter(roleItem => {
        const roleIdentifier = this.getRoleIdentifier(roleItem);
        if (roleCollectionIdentifiers.includes(roleIdentifier)) {
          return false;
        }
        roleCollectionIdentifiers.push(roleIdentifier);
        return true;
      });
      return [...rolesToAdd, ...roleCollection];
    }
    return roleCollection;
  }
}
