import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { Observable, Subject } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { QueryModel } from '../common/query.model';
import { ResponseCodeEnum } from '../Entity/response.enum';
import { AlertService } from './alert.service';
import { FALLBACK_IMAGE_URL, IMAGE_BASE_URL } from '../common/common.constant';
import * as saveAs from 'file-saver';
import { startOfDay, endOfDay, formatISO } from 'date-fns';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  unsubscribe$ = new Subject<boolean>();

  accountStatus = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Inactive' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic Customer' },
    { value: 8, name: 'Unauthorized Customer' },
    { value: 9, name: 'Customer Pin Not Set' },
    { value: 10, name: 'Unauthorized Customer Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'Customer Pin Reset' },
  ];

  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  checkerMakerStatus = [
    { value: 0, name: 'Reinitiate' },
    { value: 1, name: 'Initiate' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  currentStatus = [
    { name: 'Approve', value: 1 },
    { name: 'Reject', value: 0 },
  ];
  occupations = [];
  salarySources = [];
  genders = [];
  approximateSalaries = [];

  constructor(
    protected http: HttpClient,
    protected alertService: AlertService,
    protected applicationConfigService: ApplicationConfigService
  ) {}

  toQueryString(obj: any) {
    let parts = [];
    for (const property in obj) {
      const value = obj[property];
      if (value != null && value !== undefined) {
        parts.push(
          encodeURIComponent(property) + '=' + encodeURIComponent(value)
        );
      }
    }

    return parts.join('&');
  }

  toFormData(obj: any) {
    let formData = new FormData();
    for (const property in obj) {
      const value = obj[property];
      if (value != null && value !== undefined) {
        formData.append(property, value);
      }
    }

    return formData;
  }

  personalInfo(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'meta/personal-information'
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  getDocuments(merchant_identity: any): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      `merchant/documents/${merchant_identity}`
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  aggregatorList(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'payment/bill/aggregators'
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  fieldTypeList(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'payment/bill/field-type'
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  getUTCDate(date: any): Date {
    const _date = new Date(date);
    return new Date(
      Date.UTC(_date.getFullYear(), _date.getMonth(), _date.getDate())
    );
  }

  getPaginationQuery(event: LazyLoadEvent, query: any = null): any {
    if (!query) {
      query = new QueryModel(0, 10);
    }

    query.pageSize = event?.rows || 10;
    query.pageNumber = event?.first! > 0 ? event?.first! / query.pageSize : 0;
    query.sortBy = event?.sortField || 'id';
    query.sortOrder = event?.sortOrder && event?.sortOrder < 0 ? 'asc' : 'desc';
    return query;
  }

  getOccupation(val: any) {
    const arr = this.occupations as any[];
    return arr.find((el: any) => el.value === val)?.key;
  }
  getApproximateSalary(value: any) {
    const arr = this.approximateSalaries as any[];
    return arr.find((el: any) => el.value === value)?.key;
  }
  getSalarySource(value: any) {
    const arr = this.salarySources as any[];
    return arr.find((el: any) => el.value === value)?.key;
  }
  getGender(value: any) {
    const arr = this.genders as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }

  getAccountStatus(value: any) {
    return this.accountStatus.find((el) => el.value === value)?.name;
  }
  getCheckerMakerStatus(value: any) {
    return this.checkerMakerStatus.find((el) => el.value === value)?.name;
  }

  accountStatusList(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'customer/settings/customer/status'
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  getUserList(query: any): Observable<any> {
    const api =
      this.applicationConfigService.getEndpointFor(`user/kyc-list/all`);
    let url = `${api}?${this.toQueryString(query)}`;
    return this.http.get<any>(url);
  }

  getImageUrl(imageUrl: string) {
    return `${IMAGE_BASE_URL}${imageUrl}`;
  }

  formatDate(date: Date): string {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Downloads a file from blob data with automatic filename extraction from response headers
   * @param response - HTTP response containing the blob
   * @param fallbackName - Fallback filename if none found in headers
   * @param mimeType - Optional MIME type override
   */
  downloadFromResponse(
    response: HttpResponse<Blob>,
    fallbackName?: string,
    mimeType?: string
  ): void {
    if (response.body) {
      const fileInfo = this.extractFileInfoFromResponse(response, fallbackName);
      const blob = mimeType
        ? new Blob([response.body], { type: mimeType })
        : response.body;
      saveAs(blob, fileInfo.fileName);
    }
  }

  /**
   * Downloads a file from blob data
   * @param blob - The blob data to download
   * @param fileName - The filename for the download
   */
  downloadFromBlob(blob: Blob, fileName: string): void {
    saveAs(blob, fileName);
  }

  /**
   * Creates and downloads a file from text content
   * @param content - The text content
   * @param fileName - The filename for the download
   * @param mimeType - The MIME type (default: 'text/plain')
   */
  downloadFromText(
    content: string,
    fileName: string,
    mimeType: string = 'text/plain'
  ): void {
    const blob = new Blob([content], { type: mimeType });
    saveAs(blob, fileName);
  }

  /**
   * Downloads Excel file from blob data
   * @param blob - The blob data
   * @param fileName - The filename (without extension)
   */
  downloadExcelFile(blob: Blob, fileName: string): void {
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms-excel',
    });
    saveAs(file);
  }

  /**
   * Formats file size in bytes to human readable format
   * @param bytes - Size in bytes
   * @returns Formatted file size string
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Extracts filename and extension from HTTP response headers or URL
   * @param response - HTTP response
   * @param fallbackName - Fallback filename if none found
   * @returns Object with fileName and extension
   */
  private extractFileInfoFromResponse(
    response: HttpResponse<Blob>,
    fallbackName?: string
  ): { fileName: string; extension: string } {
    let fileName = fallbackName || 'download';
    let extension = 'FILE';

    // Try to get filename from Content-Disposition header
    const contentDisposition = response.headers.get('Content-Disposition');
    if (contentDisposition) {
      const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(
        contentDisposition
      );
      if (matches && matches[1]) {
        fileName = matches[1].replace(/['"]/g, '');
      }
    }

    // Extract extension
    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex > 0) {
      extension = fileName.substring(lastDotIndex + 1).toUpperCase();
    }

    return { fileName, extension };
  }

  formatDateToISO(
    date: Date,
    type: 'start' | 'end',
    format: 'datetime' | 'date' | 'time' = 'datetime',
    todayTimeOption: 'endOfDay' | 'currentTime' = 'endOfDay'
  ): string {
    if (!date) return '';

    try {
      if (!(date instanceof Date)) {
        date = new Date(date);
      }

      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return '';
      }

      let formattedDate: Date;

      if (type === 'start') {
        // For start date, always use start of day (00:00:00)
        formattedDate = startOfDay(date);
      } else {
        // For end date, apply the todayTimeOption
        if (todayTimeOption === 'currentTime') {
          // Use the current time
          formattedDate = new Date();
        } else {
          // Use end of day (23:59:59)
          formattedDate = endOfDay(date);
        }
      }

      // Format to ISO string based on format parameter using date-fns options
      switch (format) {
        case 'date':
          return formatISO(formattedDate, { representation: 'date' }); // Returns "2025-09-23"
        case 'time':
          return formatISO(formattedDate, { representation: 'time' }); // Returns "00:00:00.000Z"
        case 'datetime':
        default:
          return formatISO(formattedDate); // Returns full "2025-09-23T00:00:00.000Z"
      }
    } catch (error) {
      console.log('Error formatting date to ISO:', error);
      return '';
    }
  }

  getFallbackImageUrl(): string {
    return FALLBACK_IMAGE_URL; // Path to your placeholder image
  }

  getUserTypeNameById(userTypeId: string): string {
    const userType = USER_TYPE_LIST.find((ut) => ut.value === userTypeId);
    return userType ? userType.label : '--';
  }
}
