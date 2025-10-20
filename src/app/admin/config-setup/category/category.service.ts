import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICategoryFilter } from './category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/category');
  }

  create(category: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}`, category, {
      observe: 'response',
    });
  }

  update(id: number, category: any): Observable<any> {
    return this.http.put<any>(`${this.resourceUrl}/${id}`, category, {
      observe: 'response',
    });
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }

  query(filter?: ICategoryFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}?${options}`, {
      observe: 'response',
    });
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }
}
