import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PasswordPolicyService } from '../password-policy.service';
import { PasswordRestriction } from '../password-policy.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
@Component({
    selector: 'app-password-restriction',
    templateUrl: './password-restriction.component.html',
    styleUrls: ['./password-restriction.component.scss'],
    standalone: false
})
export class PasswordRestrictionComponent implements OnInit {
  restrictionForm!: FormGroup;
  isLoading = false;
  platformOptions = [
    { value: '1', label: 'App' },
    { value: '2', label: 'Web' },
  ];

  constructor(
    private fb: FormBuilder,
    private passwordRestrictionService: PasswordPolicyService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.restrictionForm = this.fb.group({
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(16),
        ],
      ],
      platformType: ['', Validators.required],
    });

    this.restrictionForm
      .get('platformType')
      ?.valueChanges.subscribe((value) => {
        this.updateValidators();
      });
  }

  updateValidators() {
    const passwordControl = this.restrictionForm.get('password');

    if (this.restrictionForm.get('platformType')?.value === '1') {
      passwordControl?.setValidators([
        Validators.required,
        Validators.minLength(4),
        Validators.maxLength(6),
        Validators.pattern('^[0-9]+$'),
      ]);
    } else {
      passwordControl?.setValidators([
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(16),
        Validators.pattern(
          '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]+$'
        ),
      ]);
    }

    passwordControl?.updateValueAndValidity();
  }

  restrictToNumbers(event: KeyboardEvent) {
    if (this.restrictionForm.get('platformType')?.value === '1') {
      const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab'];
      if (!/^\d$/.test(event.key) && !allowedKeys.includes(event.key)) {
        event.preventDefault();
      }
    }
  }
  //helll checking

  submitForm() {
    if (this.restrictionForm.valid) {
      this.isLoading = true;
      const { password, platformType } = this.restrictionForm.value;

      const formData = {
        password,
        platformType,
        active: true,
      };

      setTimeout(() => {
        this.passwordRestrictionService
          .submitPasswordRestriction(formData)
          .subscribe({
            next: (response: any) => {
              this.alertService.showResponseAlert(
                response.body.responseCode,
                response.body.responseMessage
              );
              this.isLoading = false;
              this.restrictionForm.reset();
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
