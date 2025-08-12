import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from 'src/app/auth/account.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EncryptionService } from 'src/app/auth/encryption.service';
import { ForgotPasswordService } from '../forgot-password.service';
import {
  ResetPasswordConfigResponse,
  ResetPasswordConfig,
} from '../forgot-password-config.model';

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
  securityQuestionKey: number = 2; // 1 for UserIdentity, 2 for Date of Birth
  securityQuestionText: string = 'What is your date of birth?';
  maxDate: Date = new Date();
  resetPasswordConfig: ResetPasswordConfig | null = null;
  sessionKeyOTP: string | null = null; // Add this to store the session key
  isVerifyingCode: boolean = false; // Add loading state for OTP verification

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
    private forgotPasswordService: ForgotPasswordService
  ) {
    this.forgotPasswordForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        recaptcha: [''],
        otp: ['', Validators.required],
        securityAnswer: ['', Validators.required],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      {
        validator: this.customPasswordValidator, // Custom validator for password requirements
      }
    );
  }

  ngOnInit() {
    this.getForgotPasswordConfig();
    this.loadRecaptchaScript();
  }

  getForgotPasswordConfig() {
    this.forgotPasswordService.getResetPasswordConfig().subscribe({
      next: (config: ResetPasswordConfigResponse) => {
        console.log('Config loaded:', config);
        this.resetPasswordConfig = config.data;
        if (!this.resetPasswordConfig.captchaEnabled) {
          this.forgotPasswordForm.get('recaptcha')?.setValue(null);
          this.forgotPasswordForm.get('recaptcha')?.clearValidators();
          this.forgotPasswordForm.get('recaptcha')?.updateValueAndValidity();
        }
      },
      error: (err) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  sendVerificationCode() {
    if (this.forgotPasswordForm.get('email')?.invalid) {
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
        // Store the session key from the response
        this.sessionKeyOTP = response.data.sessionKey;
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );
        this.nextStep();
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error.responseMessage,
          error.error.responseCode
        );
      },
    });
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
      next: (response: any) => {
        this.isVerifyingCode = false;
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );

        // Only proceed if verification is successful
        if (response.responseCode === 'S100000') {
          // Save the new session key from verification response
          const newSessionKey = response.data.sessionKey;

          // Call security questions API with the new session key
          this.getSecurityQuestions(newSessionKey);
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

  getSecurityQuestions(sessionKey: string) {
    this.forgotPasswordService.getSecurityQuestions({ sessionKey }).subscribe({
      next: (response: any) => {
        if (response.data && response.data.length > 0) {
          // Update security question based on available questions
          if (response.data.length === 1) {
            // Only one question available
            this.securityQuestionKey = response.data[0].id;
            this.securityQuestionText = response.data[0].value;
          } else {
            // Multiple questions available - you might want to let user choose
            // For now, defaulting to first question
            this.securityQuestionKey = response.data[0].id;
            this.securityQuestionText = response.data[0].value;
          }

          // Proceed to next step
          this.nextStep();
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

  // Update the resendCode method to use the current email
  resendCode() {
    if (!this.forgotPasswordForm.get('email')?.value) {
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
        this.alertService.showCommonAlertMessage(
          'Verification code resent successfully',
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
  customPasswordValidator(formGroup: FormGroup) {
    const newPassword = formGroup.get('newPassword')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;

    // Password requirements: at least 1 lowercase, 1 uppercase, 1 number, 1 special character, min 8 characters
    const passwordRegex =
      /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/;
    if (newPassword && !passwordRegex.test(newPassword)) {
      formGroup.get('newPassword')?.setErrors({ passwordRequirements: true });
    } else {
      formGroup.get('newPassword')?.setErrors(null);
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordsNotMatch: true });
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
    }
  }

  loadRecaptchaScript() {
    if (document.getElementById('recaptcha-script')) {
      return;
    }

    const script = document.createElement('script');
    script.id = 'recaptcha-script';
    script.src = 'https://www.google.com/recaptcha/api.js';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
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
        this.accountService
          .changePassword({
            newPassword: this.encryptionService.encrypt(newPassword),
            confirmPassword: this.encryptionService.encrypt(confirmPassword),
          })
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.responseMessage,
                res.responseCode
              );
              this.forgotPasswordForm.reset();
              this.currentStep = 1; // Reset to first step or redirect as needed
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      }
    }
  }
}
