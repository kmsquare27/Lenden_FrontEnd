import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PasswordPolicyService } from '../password-policy.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { PasswordPolicy } from '../password-policy.model';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-password-policy-list',
    templateUrl: './password-policy-list.component.html',
    styleUrls: ['./password-policy-list.component.scss'],
    standalone: false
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
      platformType: [{ value: null, disabled: true }],
      maxRepeatPasswords: [null],
      minPasswordChangePeriod: [null],
      failedAttemptsAllowed: [null],
      isActive: [false],
      maxPasswordLength: [null],
      minPasswordLength: [null],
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

  loadData(event: TableLazyLoadEvent): void {
    this.queryModel.page = event.first! / event.rows! + 1;
    this.queryModel.pageSize = event.rows!;
    this.fetchPasswordPolicies();
  }

  editPolicy(policy: any): void {
    this.selectedPolicy = policy;
    console.log(this.selectedPolicy);
    try {
      this.updateForm.setValue({
        platformType: policy.platformType,
        maxRepeatPasswords: policy.maxRepeatPasswords,
        minPasswordChangePeriod: policy.minPasswordChangePeriod,
        failedAttemptsAllowed: policy.failedAttemptsAllowed,
        isActive: policy.active,
        maxPasswordLength: policy.maxPasswordLength,
        minPasswordLength: policy.minPasswordLength,
      });
      console.log('Form values set successfully');
      this.displayDialog = true;
    } catch (error) {
      console.error('Error setting form values:', error);
    }
  }

  onSubmit(): void {
    if (this.updateForm.valid && this.selectedPolicy) {
      this.isLoading = true;
      const payload = {
        platformType: this.selectedPolicy.platformType,
        maxRepeatPasswords: Number(this.updateForm.value.maxRepeatPasswords),
        minPasswordChangePeriod: Number(
          this.updateForm.value.minPasswordChangePeriod
        ),
        failedAttemptsAllowed: Number(
          this.updateForm.value.failedAttemptsAllowed
        ),
        isActive: this.updateForm.value.isActive,
        maxPasswordLength: Number(this.updateForm.value.maxPasswordLength),
        minPasswordLength: Number(this.updateForm.value.minPasswordLength),
      };

      this.passwordPolicyService.updatePasswordPolicy(payload).subscribe({
        next: (response: any) => {
          this.alertService.showResponseAlert(
            response.body.responseCode,
            response.body.responseMessage
          );
          this.isLoading = false;
          this.displayDialog = false;
          this.fetchPasswordPolicies();
        },
        error: (err: any) => {
          console.error('Error updating password policy', err);
          this.alertService.showErrorMessage(
            'Failed to update password Restriction.',
            'ERROR'
          );
          this.isLoading = false;
        },
      });
    }
  }
}
