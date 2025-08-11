import { Injectable } from '@angular/core';
import { ApplicationConfigService } from '../core/config/application-config.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ForgotPasswordService {
  private resourceUrl: string;
  constructor(
    private http: HttpClient,
    private applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'admin/public/reset-password/config'
    );
  }

  getResetPasswordConfig(): Observable<any> {
    return this.http.get<any>(this.resourceUrl);
  }
}
