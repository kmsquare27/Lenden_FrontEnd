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
      maxRepeatPasswords: ['', [Validators.required, Validators.min(1)]],
      minPasswordChangePeriod: ['', [Validators.required, Validators.min(1)]],
      failedAttemptsAllowed: ['', [Validators.required, Validators.min(1)]],
      isActive: [null, Validators.required],
    });
  }

  onSubmit(): void {
    if (this.passwordPolicyForm.valid) {
      this.isLoading = true;

      const {
        platformType,
        maxRepeatPasswords,
        minPasswordChangePeriod,
        failedAttemptsAllowed,
        isActive,
      } = this.passwordPolicyForm.value;
      console.log(isActive);

      const formData = {
        platformType: platformType,
        maxRepeatPasswords,
        minPasswordChangePeriod,
        failedAttemptsAllowed,
        isActive: isActive,
      };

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
