import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { DropdownOption } from './dynamic-filter.interface';

@Injectable({
  providedIn: 'root'
})
export class DynamicFilterService {
  private apiUrl = '/api'; // Update this with your actual API base URL

  constructor(private http: HttpClient) {}

  /**
   * Load dependent dropdown options based on parent field selection
   * @param reportCode - The report code
   * @param parameterCode - The parameter code for the dependent field
   * @param filterKey - The parent field key
   * @param filterValue - The parent field value
   */
  getDependentOptions(
    reportCode: string,
    parameterCode: string,
    filterKey: string,
    filterValue: string
  ): Observable<DropdownOption[]> {
    let params = new HttpParams()
      .set('reportCode', reportCode)
      .set('parameterCode', parameterCode)
      .set('filterKey', filterKey)
      .set('filterValue', filterValue);

    // Update this URL to match your actual API endpoint
    return this.http.get<any>(`${this.apiUrl}/dynamic-report/dependent-options`, { params }).pipe(
      map(response => {
        if (response.responseCode === 'S100000' && response.data) {
          return response.data;
        }
        return [];
      })
    );
  }
}
