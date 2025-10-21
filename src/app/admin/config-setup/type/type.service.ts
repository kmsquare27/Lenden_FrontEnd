import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITypeFilter } from './type.model';

@Injectable({
  providedIn: 'root',
})
export class TypeService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/merchant/type');
  }

  create(type: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}`, type);
  }

  update(id: number, type: any): Observable<any> {
    return this.http.put<any>(`${this.resourceUrl}/${id}`, type);
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`);
  }

  query(filter?: ITypeFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/list?${options}`);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/${id}`);
  }
}
