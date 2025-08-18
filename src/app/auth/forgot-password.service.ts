// forgot-password.service.ts
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from '../core/config/application-config.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ResetPasswordConfigResponse,
  VerifyCodeResponse,
  SecurityQuestionPayload,
  UpdatePasswordPayload,
} from './forgot-password-config.model';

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

  verifyCode(data: {
    sessionKey: string;
    verificationCode: string;
  }): Observable<VerifyCodeResponse> {
    return this.http.post<VerifyCodeResponse>(
      `${this.resourceUrl}/verify-code`,
      data
    );
  }

  verifySecurityQuestions(data: SecurityQuestionPayload): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/verify-security-questions`,
      data
    );
  }
  updatePassword(data: UpdatePasswordPayload): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/update`, data);
  }
}
