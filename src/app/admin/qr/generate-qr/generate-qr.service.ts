import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApplicationConfigService } from '../../../core/config/application-config.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GenerateQrService {
  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService
  ) {}

  exportGenerateQRCode() {
    const api = this.configService.getEndpointFor(`user/bulk-qr/demo/export`);
    return this.http.get(`${api}`, {
      responseType: 'arraybuffer',
    });
  }

  bulkUpload(payload: FormData): Observable<any> {
    const api = this.configService.getEndpointFor(
      `user/bulk-qr-code/generate/excel`
    );
    return this.http.post<any>(api, payload);
  }

  singleQRCode(payload: any): Observable<any> {
    const api = this.configService.getEndpointFor(
      `user/qr-code/single/generate`
    );
    return this.http.post<any>(api, payload);
  }
}
