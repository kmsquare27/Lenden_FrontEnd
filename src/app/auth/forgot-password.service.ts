import { Injectable } from '@angular/core';
import { ApplicationConfigService } from '../core/config/application-config.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResetPasswordConfigResponse } from './forgot-password-config.model';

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
      'admin/public/reset-password'
    );
  }

  getResetPasswordConfig(): Observable<ResetPasswordConfigResponse> {
    return this.http.get<ResetPasswordConfigResponse>(
      `${this.resourceUrl}/config`
    );
  }
  sendVerificationCode(data: {
    email: string;
    userCaptchaResponseToken: string | null;
  }): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/send-verification-code`,
      data
    );
  }
  // In your forgot-password.service.ts
  verifyCode(data: {
    sessionKey: string;
    verificationCode: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/verify-code`, data);
  }

  getSecurityQuestions(data: { sessionKey: string }): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/security-questions`, data);
  }
}
