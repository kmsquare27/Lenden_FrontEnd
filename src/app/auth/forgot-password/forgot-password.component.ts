import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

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
  securityQuestionText: string = '';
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

  constructor(private fb: FormBuilder) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      recaptcha: [''],
      otp: ['', Validators.required],
      securityAnswer: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.loadRecaptchaScript();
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
    // This will be called when the reCAPTCHA is clicked
    // We'll manually set the form control value when verification is complete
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
      console.log(this.currentStep);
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

    input.value = input.value.replace(/[^0-9]/g, ''); // Only allow numbers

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
    // Implement resend code logic here
    console.log('Resend OTP clicked');
  }

  submit() {
    // Handle password reset logic
  }
}
