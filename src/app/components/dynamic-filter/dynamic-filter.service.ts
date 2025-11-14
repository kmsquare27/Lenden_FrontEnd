import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { DropdownOption } from './dynamic-filter.interface';
import { ApplicationConfigService } from '../../core/config/application-config.service';

@Injectable({
  providedIn: 'root',
})
export class DynamicFilterService {
  constructor(
    private http: HttpClient,
    private applicationConfigService: ApplicationConfigService
  ) {}

  getDependentOptions(
    reportCode: string,
    parameterCode: string,
    filterKey: string,
    filterValue: string
  ): Observable<DropdownOption[]> {
    let params = new HttpParams()
      .set('parameterCode', parameterCode)
      .set('filterKey', filterValue); // filterKey param contains the selected parent value

    const url = this.applicationConfigService.getEndpointFor(
      'report/dynamic-report/dependent-dropdown-option'
    );

    return this.http.get<any>(url, { params }).pipe(
      map((response) => {
        if (response.responseCode === 'S100000' && response.data) {
          return response.data;
        }
        return [];
      })
    );
  }
}
