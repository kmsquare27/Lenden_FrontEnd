import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';

import { PasswordPolicy } from '../password-policy.model';
import { PasswordPolicyService } from '../password-policy.service';

@Component({
  selector: 'app-password-policy-list',
  templateUrl: './password-policy-list.component.html',
  styleUrls: ['./password-policy-list.component.scss'],
  standalone: false,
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

  tableConfig!: DataTableConfig;
  loading = false;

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
    this.initializeTableConfig();
    this.fetchPasswordPolicies();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'password-policy-table',
      columns: [
        {
          field: 'platformLabel',
          header: 'Platform',
          minWidth: '140px',
          filterable: false,
        },
        {
          field: 'maxRepeatPasswords',
          header: 'Max Repeat Passwords',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'minPasswordChangePeriod',
          header: 'Min Password Change Period',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'failedAttemptsAllowed',
          header: 'Max Failed Attempts',
          minWidth: '170px',
          filterable: false,
        },
        {
          field: 'maxPasswordLength',
          header: 'Max Password Length',
          minWidth: '170px',
          filterable: false,
        },
        {
          field: 'minPasswordLength',
          header: 'Min Password Length',
          minWidth: '170px',
          filterable: false,
        },
        {
          field: 'isActive',
          header: 'Active',
          minWidth: '120px',
          filterable: false,
          dataType: 'status',
          statusConfig: {
            map: {
              true: { label: 'Active', severity: 'success', icon: 'pi pi-check-circle' },
              false: { label: 'Inactive', severity: 'danger', icon: 'pi pi-times-circle' },
            },
          },
        },
      ],
      features: {
        export: false,
        filter: false,
        showFilterChips: false,
        rowHover: true,
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'platformType',
      lazy: true,
      emptyMessage: 'No password policies found.',
      card: {
        enabled: false,
      },
    };
  }

  fetchPasswordPolicies(): void {
    this.isLoading = true;
    this.loading = true;
    this.passwordPolicyService.getPasswordPolicy().subscribe({
      next: (response: any) => {
        const data = response.data || [];
        this.passwordPolicies = data.map((p: any) => ({
          ...p,
          platformLabel: p.platformType === 1 ? 'App' : 'Web',
        }));
        this.totalRecords = response.totalRecords || 0;
        this.isLoading = false;
        this.loading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.loading = false;
        this.alertService.showCommonAlertMessage('Failed to fetch password policies.', 'ERROR');
      },
    });
  }

  handleTableEvent(event: any): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        if (lazyEvent.rows != null && lazyEvent.first != null) {
          this.queryModel.page = lazyEvent.first / lazyEvent.rows + 1;
          this.queryModel.pageSize = lazyEvent.rows;
        }
        this.fetchPasswordPolicies();
        break;
      }

      case 'action':
        if (event.action === 'edit' && event.data) {
          this.editPolicy(event.data as PasswordPolicy);
        }
        break;
    }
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
        minPasswordChangePeriod: Number(this.updateForm.value.minPasswordChangePeriod),
        failedAttemptsAllowed: Number(this.updateForm.value.failedAttemptsAllowed),
        isActive: this.updateForm.value.isActive,
        maxPasswordLength: Number(this.updateForm.value.maxPasswordLength),
        minPasswordLength: Number(this.updateForm.value.minPasswordLength),
      };

      this.passwordPolicyService.updatePasswordPolicy(payload).subscribe({
        next: (response: any) => {
          this.alertService.showResponseAlert(response.body.responseCode, response.body.responseMessage);
          this.isLoading = false;
          this.displayDialog = false;
          this.fetchPasswordPolicies();
        },
        error: (err: any) => {
          console.error('Error updating password policy', err);
          this.alertService.showErrorMessage('Failed to update password Restriction.', 'ERROR');
          this.isLoading = false;
        },
      });
    }
  }
}
