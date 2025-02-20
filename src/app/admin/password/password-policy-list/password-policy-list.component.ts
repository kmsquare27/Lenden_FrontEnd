import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { LazyLoadEvent } from 'primeng/api';
import { PasswordPolicyService } from '../password-policy.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { PasswordPolicy } from '../password-policy.model';

@Component({
  selector: 'app-password-policy-list',
  templateUrl: './password-policy-list.component.html',
  styleUrls: ['./password-policy-list.component.scss'],
})
export class PasswordPolicyListComponent implements OnInit {
  passwordPolicies: PasswordPolicy[] = [];
  isLoading: boolean = false;
  totalRecords: number = 0;
  queryModel = {
    pageSize: 10,
    page: 1,
  };

  selectedPolicy: PasswordPolicy | null = null;
  displayDialog: boolean = false;
  updateForm: FormGroup;

  constructor(
    private passwordPolicyService: PasswordPolicyService,
    private fb: FormBuilder,
    private alertService: AlertService
  ) {
    this.updateForm = this.fb.group({
      maxRepeatPasswords: [null],
      minPasswordChangePeriod: [null],
      maxFailedAttempts: [null],
      active: [false],
    });
  }

  ngOnInit(): void {
    this.fetchPasswordPolicies();
  }

  fetchPasswordPolicies(): void {
    this.isLoading = true;
    this.passwordPolicyService.getPasswordPolicy().subscribe({
      next: (response: any) => {
        this.passwordPolicies = response.data || [];
        this.totalRecords = response.totalRecords || 0;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.alertService.showCommonAlertMessage(
          'Failed to fetch password policies.',
          'ERROR'
        );
      },
    });
  }

  loadData(event: LazyLoadEvent): void {
    this.queryModel.page = event.first! / event.rows! + 1;
    this.queryModel.pageSize = event.rows!;
    this.fetchPasswordPolicies();
  }

  editPolicy(policy: PasswordPolicy): void {
    console.log('update button clicked');
    this.selectedPolicy = policy;
    try {
      this.updateForm.setValue({
        maxRepeatPasswords: policy.maxRepeatPasswords,
        minPasswordChangePeriod: policy.minPasswordChangePeriod,
        maxFailedAttempts: policy.maxFailedAttempts,
        active: policy.active,
      });
      console.log('Form values set successfully');
    } catch (error) {
      console.error('Error setting form values:', error);
    }
    this.displayDialog = true;
    console.log('displayDialog:', this.displayDialog);
  }

  onSubmit(): void {
    if (this.updateForm.valid && this.selectedPolicy) {
      this.isLoading = true;
      const payload = {
        platformType: this.selectedPolicy.platformType, // Cannot be changed
        maxRepeatPasswords: Number(this.updateForm.value.maxRepeatPasswords),
        minPasswordChangePeriod: Number(
          this.updateForm.value.minPasswordChangePeriod
        ),
        maxFailedAttempts: Number(this.updateForm.value.maxFailedAttempts),
        isActive: this.updateForm.value.active,
      };

      this.passwordPolicyService.updatePasswordPolicy(payload).subscribe({
        next: (response: any) => {
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
          this.isLoading = false;
          this.displayDialog = false;
          this.fetchPasswordPolicies(); // Refresh the list
        },
        error: (err: any) => {
          console.error('Error updating password policy', err);
          this.alertService.showCommonAlertMessage(
            'Failed to update password policy.',
            'ERROR'
          );
          this.isLoading = false;
        },
      });
    }
  }
}
