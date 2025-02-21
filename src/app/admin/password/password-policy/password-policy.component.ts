import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PasswordPolicyService } from '../password-policy.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-password-policy',
  templateUrl: './password-policy.component.html',
  styleUrls: ['./password-policy.component.scss'],
})
export class PasswordPolicyComponent implements OnInit {
  passwordPolicyForm!: FormGroup;
  isLoading = false;

  platformTypes = [
    { label: 'App', value: 1 },
    { label: 'Web', value: 2 },
  ];

  activeOptions = [
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
  ];

  constructor(
    private fb: FormBuilder,
    private passwordRestrictionService: PasswordPolicyService,

    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.passwordPolicyForm = this.fb.group({
      platformType: [null, Validators.required],
      maxRepeatedPasswords: ['', [Validators.required, Validators.min(1)]],
      minPasswordChangePeriod: ['', [Validators.required, Validators.min(1)]],
      maxFailedAttempts: ['', [Validators.required, Validators.min(1)]],
      isActive: [null, Validators.required],
    });
  }

  onSubmit(): void {
    if (this.passwordPolicyForm.valid) {
      this.isLoading = true;

      const {
        platformType,
        maxRepeatedPasswords,
        minPasswordChangePeriod,
        maxFailedAttempts,
        isActive,
      } = this.passwordPolicyForm.value;

      const formData = {
        platformType: platformType === 'App' ? 1 : 2,
        maxRepeatedPasswords,
        minPasswordChangePeriod,
        maxFailedAttempts,
        isActive: isActive === 'Active' ? true : false,
      };

      console.log('Submitting Data:', formData);

      setTimeout(() => {
        this.passwordRestrictionService
          .submitPasswordPolicy(formData)
          .subscribe({
            next: (response: any) => {
              this.alertService.showResponseAlert(
                response.body.responseCode,
                response.body.responseMessage
              );
              this.isLoading = false;
              this.passwordPolicyForm.reset();
            },
            error: (error: any) => {
              this.alertService.showErrorMessage(
                'Failed to set password restriction.',
                'ERROR'
              );
              this.isLoading = false;
            },
          });
      }, 1500);
    }
  }
}
