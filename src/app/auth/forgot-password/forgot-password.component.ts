import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from 'src/app/auth/account.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EncryptionService } from 'src/app/auth/encryption.service';
import { ForgotPasswordService } from '../forgot-password.service';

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
      next: (config) => {
        console.log('Config loaded:', config);
      },
      error: (err) => {
        console.error('Failed to load config', err);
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

  onOtpInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const nextInput = input.nextElementSibling as HTMLInputElement;

    input.value = input.value.replace(/[^0-9]/g, '');

    const inputs = Array.from(
      document.querySelectorAll<HTMLInputElement>('input[data-index]')
    );
    const otp = inputs.map((inp) => inp.value).join('');
    this.forgotPasswordForm.get('otp')?.setValue(otp);

    if (input.value && nextInput) {
      nextInput.focus();
    }
  }

  onOtpKeydown(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace' && !input.value) {
      const prevInput = input.previousElementSibling as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  resendCode() {
    console.log('Resend OTP clicked');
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
