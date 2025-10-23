import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { map } from 'rxjs/operators';
import { DynamicReportResponse } from '../components/dynamic-filter/dynamic-filter.interface';
import { DynamicTableResponse } from '../components/dynamic-table/dynamic-table.interface';

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  private useMockData = true; // Set to false to use real API

  constructor(private http: HttpClient) {}

  /**
   * Load report definition (filter configuration)
   */
  getReportDefinition(reportCode: string): Observable<DynamicReportResponse> {
    if (this.useMockData) {
      return this.http
        .get<DynamicReportResponse>('/assets/mock-data/report-definition.mock.json')
        .pipe(delay(500)); // Simulate network delay
    }

    return this.http.get<DynamicReportResponse>(`/api/report/definition`, {
      params: { reportCode },
    });
  }

  /**
   * Load report data with filters and pagination
   */
  getReportData(
    reportCode: string,
    filters: any = {},
    page: number = 1,
    pageSize: number = 10
  ): Observable<DynamicTableResponse> {
    if (this.useMockData) {
      return this.http
        .get<DynamicTableResponse>('/assets/mock-data/activity-report.mock.json')
        .pipe(
          delay(800), // Simulate network delay
          map((response) => {
            // Simulate filtering and pagination
            let filteredData = [...response.data.data];

            // Apply filters
            if (filters.walletNo) {
              filteredData = filteredData.filter((item: any) =>
                item['Wallet No'].includes(filters.walletNo)
              );
            }

            if (filters.activityType) {
              filteredData = filteredData.filter(
                (item: any) => item['Activity Name'] === filters.activityType
              );
            }

            if (filters.activityStatus) {
              filteredData = filteredData.filter(
                (item: any) => item['Activity Status'] === filters.activityStatus
              );
            }

            // Simulate pagination
            const totalItems = filteredData.length;
            const totalPages = Math.ceil(totalItems / pageSize);
            const start = (page - 1) * pageSize;
            const end = start + pageSize;
            const paginatedData = filteredData.slice(start, end);

            return {
              responseCode: 'S100000',
              responseMessage: 'Operation is successful.',
              data: {
                currentPage: page,
                pageSize: pageSize,
                totalItems: totalItems,
                totalPages: totalPages,
                data: paginatedData,
              },
            };
          })
        );
    }

    return this.http.get<DynamicTableResponse>(`/api/report/data`, {
      params: {
        reportCode,
        ...filters,
        pageNumber: (page - 1).toString(),
        pageSize: pageSize.toString(),
      },
    });
  }

  /**
   * Export report
   */
  exportReport(reportCode: string, filters: any = {}): Observable<any> {
    if (this.useMockData) {
      return of({
        responseCode: 'S100000',
        responseMessage: 'Export request submitted successfully.',
        data: {
          exportId: 'EXP-' + Date.now(),
          status: 'Processing',
          message: 'Your export will be ready shortly. You will receive an email notification.',
        },
      }).pipe(delay(1000));
    }

    return this.http.post(`/api/report/export`, {
      reportCode,
      ...filters,
    });
  }

  /**
   * Toggle between mock and real API
   */
  setUseMockData(useMock: boolean): void {
    this.useMockData = useMock;
  }

  /**
   * Check if using mock data
   */
  isUsingMockData(): boolean {
    return this.useMockData;
  }
}
