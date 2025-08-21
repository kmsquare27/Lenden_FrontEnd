import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from 'src/app/auth/account.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EncryptionService } from 'src/app/auth/encryption.service';
import { ForgotPasswordService } from '../forgot-password.service';
import {
  ResetPasswordConfigResponse,
  ResetPasswordConfig,
  VerifyCodeResponse,
  SecurityQuestionPayload,
} from '../forgot-password-config.model';
import { Router } from '@angular/router';

declare var grecaptcha: any;

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnInit {
  currentStep = 1;
  totalSteps = 4;
  forgotPasswordForm: FormGroup;
  maxDate: Date = new Date();
  resetPasswordConfig: ResetPasswordConfig | null = null;
  sessionKeyOTP: string | null = null;
  isVerifyingCode: boolean = false;
  sessionKeySecurity: string = '';
  securityQuestions: { [key: string]: string } = {};
  securityQuestionText: string = '';
  securityQuestionKey: number = 0;
  showBothSecurityFields: boolean = false;
  isVerifyingSecurity: boolean = false;
  sessionKeyFinal: string = '';
  resendTimer: number = 180;
  canResend: boolean = false;
  timerInterval: any;
  recaptchaWidgetId: any = null;

  steps = ['Step 1', 'Step 2', 'Step 3', 'Step 4'];
  stepHeaders = [
    {
      title: 'Reset Your Password',
      subtitle:
        "We'll send a verification code to your registered email address.",
    },
    {
      title: 'OTP Verify',
      subtitle:
        'Enter the 6-digit verification code sent to r***************3@gmail.com',
    },
    {
      title: 'Security Question',
      subtitle:
        'Answer the security question you set during account creation for added security.',
    },
    {
      title: 'Set New Password',
      subtitle: 'Create a new password for your account.',
    },
  ];

  constructor(
    private fb: FormBuilder,
    private accountService: AccountService,
    private alertService: AlertService,
    private encryptionService: EncryptionService,
    private forgotPasswordService: ForgotPasswordService,
    private router: Router
  ) {
    this.forgotPasswordForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        recaptcha: [''],
        otp: ['', Validators.required],
        dateOfBirth: [''],
        phoneNumber: [''],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      {
        validator: this.customPasswordValidator,
      }
    );
  }

  ngOnInit() {
    this.getForgotPasswordConfig();
    this.updateRecaptchaValidation();
  }
  ngOnDestroy() {
    this.resetRecaptcha();
  }

  getForgotPasswordConfig() {
    this.forgotPasswordService.getResetPasswordConfig().subscribe({
      next: (config: ResetPasswordConfigResponse) => {
        console.log('Config loaded:', config);
        this.resetPasswordConfig = config.data;

        if (this.resetPasswordConfig.captchaEnabled) {
          this.loadRecaptchaScript();
        } else {
          this.forgotPasswordForm.get('recaptcha')?.setValue('DISABLED');
          this.forgotPasswordForm.get('recaptcha')?.clearValidators();
          this.forgotPasswordForm.get('recaptcha')?.updateValueAndValidity();
        }
      },
      error: (err) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  loadRecaptchaScript() {
    console.log('Loading reCAPTCHA script...');
    if (document.getElementById('recaptcha-script')) {
      this.renderRecaptcha();
      return;
    }

    const script = document.createElement('script');
    script.id = 'recaptcha-script';
    script.src = 'https://www.google.com/recaptcha/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      this.renderRecaptcha();
    };
    document.head.appendChild(script);
  }

  renderRecaptcha() {
    console.log('Rendering reCAPTCHA...');
    console.log('Site key:', '6LfRTK0rAAAAAOnErUL5vGWZMPb5GZ5EwYNNJx1s');
    setTimeout(() => {
      if (typeof grecaptcha !== 'undefined' && grecaptcha.render) {
        const recaptchaContainer = document.getElementById(
          'recaptcha-container'
        );
        if (recaptchaContainer) {
          recaptchaContainer.innerHTML = '';

          this.recaptchaWidgetId = grecaptcha.render('recaptcha-container', {
            sitekey: '6LfRTK0rAAAAAOnErUL5vGWZMPb5GZ5EwYNNJx1s',
            theme: 'light',
            size: 'normal',
            callback: (response: string) => {
              console.log('reCAPTCHA response:', response);
              this.forgotPasswordForm.get('recaptcha')?.setValue(response);
              this.forgotPasswordForm.get('recaptcha')?.markAsTouched();
            },
            'expired-callback': () => {
              console.log('reCAPTCHA expired');
              this.forgotPasswordForm.get('recaptcha')?.setValue('');
              this.forgotPasswordForm
                .get('recaptcha')
                ?.setErrors({ expired: true });
            },
            'error-callback': () => {
              console.log('reCAPTCHA error');
              this.forgotPasswordForm.get('recaptcha')?.setValue('');
              this.forgotPasswordForm
                .get('recaptcha')
                ?.setErrors({ error: true });
            },
          });
        }
      }
    }, 500);
  }

  resetRecaptcha() {
    if (this.recaptchaWidgetId !== null && typeof grecaptcha !== 'undefined') {
      grecaptcha.reset(this.recaptchaWidgetId);
    }
  }
  private updateRecaptchaValidation() {
    if (this.resetPasswordConfig?.captchaEnabled) {
      this.forgotPasswordForm
        .get('recaptcha')
        ?.setValidators([Validators.required]);
    } else {
      this.forgotPasswordForm.get('recaptcha')?.clearValidators();
      this.forgotPasswordForm.get('recaptcha')?.setValue('DISABLED');
    }
    this.forgotPasswordForm.get('recaptcha')?.updateValueAndValidity();
  }

  sendVerificationCode() {
    if (this.forgotPasswordForm.get('email')?.invalid) {
      return;
    }

    const captchaToken = this.resetPasswordConfig?.captchaEnabled
      ? this.forgotPasswordForm.get('recaptcha')?.value
      : 'DISABLED';

    const payload = {
      email: this.forgotPasswordForm.get('email')?.value,
      userCaptchaResponseToken: captchaToken,
    };

    this.forgotPasswordService.sendVerificationCode(payload).subscribe({
      next: (response: any) => {
        this.sessionKeyOTP = response.data.sessionKey;
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );
        this.startResendTimer();
        this.nextStep();
        this.resetRecaptcha();
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error.responseMessage,
          error.error.responseCode
        );
        this.resetRecaptcha();
      },
    });
  }
  startResendTimer() {
    this.canResend = false;
    this.resendTimer = 180;

    this.timerInterval = setInterval(() => {
      this.resendTimer--;

      if (this.resendTimer <= 0) {
        clearInterval(this.timerInterval);
        this.canResend = true;
      }
    }, 1000);
  }
  verifyOtp() {
    if (this.forgotPasswordForm.get('otp')?.invalid || !this.sessionKeyOTP) {
      return;
    }

    this.isVerifyingCode = true;

    const payload = {
      sessionKey: this.sessionKeyOTP,
      verificationCode: this.forgotPasswordForm.get('otp')?.value,
    };

    this.forgotPasswordService.verifyCode(payload).subscribe({
      next: (response: VerifyCodeResponse) => {
        this.isVerifyingCode = false;
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );

        if (response.responseCode === 'S100000') {
          this.sessionKeySecurity = response.data.sessionKey;
          const questions = response.data.securityQuestions;
          this.securityQuestions = questions;

          if (questions['1'] && questions['2']) {
            this.currentStep = 3;
            this.showBothSecurityFields = true;
          } else if (questions['1']) {
            this.currentStep = 3;
            this.securityQuestionText = questions['1'];
            this.securityQuestionKey = 1;
            this.showBothSecurityFields = false;
          } else if (questions['2']) {
            this.currentStep = 3;
            this.securityQuestionText = questions['2'];
            this.securityQuestionKey = 2;
            this.showBothSecurityFields = false;
          } else {
            this.currentStep = 4;
          }
        }
      },
      error: (error) => {
        this.isVerifyingCode = false;
        this.alertService.showCommonAlertMessage(
          error.error.responseMessage,
          error.error.responseCode
        );
      },
    });
  }
  resendCode() {
    if (!this.forgotPasswordForm.get('email')?.value || !this.canResend) {
      return;
    }

    const payload = {
      email: this.forgotPasswordForm.get('email')?.value,
      userCaptchaResponseToken: this.resetPasswordConfig?.captchaEnabled
        ? this.forgotPasswordForm.get('recaptcha')?.value
        : null,
    };

    this.forgotPasswordService.sendVerificationCode(payload).subscribe({
      next: (response: any) => {
        this.sessionKeyOTP = response.data.sessionKey;
        this.startResendTimer();
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error.responseMessage,
          error.error.responseCode
        );
      },
    });
  }

  verifySecurityQuestions() {
    const payload: SecurityQuestionPayload = {
      sessionKey: this.sessionKeySecurity,
    };

    if (this.showBothSecurityFields) {
      if (
        this.forgotPasswordForm.get('dateOfBirth')?.invalid ||
        this.forgotPasswordForm.get('phoneNumber')?.invalid
      ) {
        return;
      }

      const dobValue = this.forgotPasswordForm.get('dateOfBirth')?.value;
      if (dobValue) {
        payload.dateOfBirth = this.formatDate(dobValue);
      }
      payload.phoneNumber = this.forgotPasswordForm.get('phoneNumber')?.value;
    } else {
      if (this.securityQuestionKey === 1) {
        if (this.forgotPasswordForm.get('dateOfBirth')?.invalid) return;

        const dobValue = this.forgotPasswordForm.get('dateOfBirth')?.value;
        if (dobValue) {
          payload.dateOfBirth = this.formatDate(dobValue);
        }
      } else if (this.securityQuestionKey === 2) {
        if (this.forgotPasswordForm.get('phoneNumber')?.invalid) return;
        payload.phoneNumber = this.forgotPasswordForm.get('phoneNumber')?.value;
      }
    }

    this.isVerifyingSecurity = true;

    this.forgotPasswordService.verifySecurityQuestions(payload).subscribe({
      next: (response: any) => {
        this.isVerifyingSecurity = false;
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );

        if (response.responseCode === 'S100000') {
          this.currentStep = 4;
          this.sessionKeyFinal = response.data.sessionKey;
        }
      },
      error: (error) => {
        this.isVerifyingSecurity = false;
        this.alertService.showCommonAlertMessage(
          error.error.responseMessage,
          error.error.responseCode
        );
      },
    });
  }

  private formatDate(date: Date | string): string {
    if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return date;
    }
    const d = new Date(date);
    const year = d.getFullYear();
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);

    return `${year}-${month}-${day}`;
  }
  formatTimer(): string {
    const minutes = Math.floor(this.resendTimer / 60);
    const seconds = this.resendTimer % 60;
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  }

  customPasswordValidator(formGroup: FormGroup) {
    const newPassword = formGroup.get('newPassword')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    const passwordRegex =
      /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/;
    if (newPassword && !passwordRegex.test(newPassword)) {
      formGroup.get('newPassword')?.setErrors({ passwordRequirements: true });
    } else {
      formGroup.get('newPassword')?.setErrors(null);
    }
    if (newPassword !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordsNotMatch: true });
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
    }
  }

  onRecaptchaClick() {
    setTimeout(() => {
      if (grecaptcha && grecaptcha.getResponse()) {
        this.forgotPasswordForm
          .get('recaptcha')
          ?.setValue(grecaptcha.getResponse());
        this.forgotPasswordForm.get('recaptcha')?.markAsTouched();
      }
    }, 500);
  }

  getMaskedEmail(): string {
    const email = this.forgotPasswordForm.get('email')?.value;
    if (email) {
      const [username, domain] = email.split('@');
      const maskedUsername =
        username[0] + '*'.repeat(username.length - 2) + username.slice(-1);
      return `${maskedUsername}@${domain}`;
    }
    return 'r***************3@gmail.com';
  }

  nextStep() {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  getStepLabel(step: number): string {
    switch (step) {
      case 1:
        return 'Verify Email';
      case 2:
        return 'OTP';
      case 3:
        return 'Security Question';
      case 4:
        return 'New Password';
      default:
        return '';
    }
  }

  submit() {
    if (this.forgotPasswordForm.valid) {
      const { newPassword, confirmPassword } = this.forgotPasswordForm.value;

      if (newPassword === confirmPassword) {
        const payload = {
          password: newPassword,
          confirmPassword: confirmPassword,
          sessionKey: this.sessionKeyFinal,
        };

        this.forgotPasswordService.updatePassword(payload).subscribe({
          next: (response: any) => {
            this.alertService.showCommonAlertMessage(
              response.responseMessage,
              response.responseCode
            );

            if (response.responseCode === 'S100000') {
              this.forgotPasswordForm.reset();
              this.currentStep = 1;
              this.router.navigate(['/auth/login']);
            }
          },
          error: (error) => {
            this.alertService.showCommonAlertMessage(
              error.error.responseMessage,
              error.error.responseCode
            );
          },
        });
      }
    }
  }
}
