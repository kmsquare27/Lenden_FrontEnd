import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApplicationConfigService } from '../../../core/config/application-config.service';

@Injectable({
  providedIn: 'root',
})
export class BulkBanglaQrCodeService {
  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService
  ) {}

  exportBulkBanglaQRCode() {
    const api = this.configService.getEndpointFor(`user/bangla-qr/bulk/demo/export`);
    return this.http.get(`${api}`, {
      responseType: 'arraybuffer',
    });
  }

  bulkUpload(payload: FormData): Observable<any> {
    const api = this.configService.getEndpointFor(`user/bangla-qr/bulk/generate/excel`);
    return this.http.post<any>(api, payload);
  }

  singleQRCode(payload: any): Observable<any> {
    const api = this.configService.getEndpointFor(`user/bangla-qr/single/generate`);
    return this.http.post<any>(api, payload);
  }
}
