import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TableLazyLoadEvent } from 'primeng/table';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';

import { RestrictedPassword } from '../password-policy.model';
import { PasswordPolicyService } from '../password-policy.service';

@Component({
  selector: 'app-restricted-password-list',
  templateUrl: './restricted-password-list.component.html',
  styleUrls: ['./restricted-password-list.component.scss'],
  standalone: false,
})
export class RestrictedPasswordListComponent implements OnInit {
  tableConfig!: DataTableConfig;
  restrictedPasswords: any[] = [];
  totalRecords: number = 0;
  loading: boolean = true;
  isLoading: boolean = false;
  queryModel = {
    pageSize: 10,
    page: 1,
  };

  selectedPassword: any = null;
  displayDialog: boolean = false;
  updateForm: FormGroup;
  constructor(
    private passwordRestrictionService: PasswordPolicyService,
    private fb: FormBuilder,
    private alertService: AlertService
  ) {
    this.updateForm = this.fb.group({
      platformType: [null],
      active: [false],
    });
  }

  ngOnInit() {
    this.initializeTableConfig();
    this.fetchRestrictedPasswords();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'restricted-password-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'password',
          header: 'Password',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'platformLabel',
          header: 'Platform',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            Active: 'success',
            Inactive: 'secondary',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'createdBy',
          header: 'Created By',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'createdDateTime',
          header: 'Created Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        filter: false,
        showFilterChips: false,
        create: false,
        rowHover: true,
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'password',
      lazy: true,
      emptyMessage: 'No restricted passwords found.',
      card: {
        enabled: true,
        title: 'Restricted Password List',
      },
    };
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        const tableEvent: TableLazyLoadEvent = {
          first: lazyEvent.first,
          rows: lazyEvent.rows,
          sortField: lazyEvent.sortField,
          sortOrder: lazyEvent.sortOrder,
        } as any;
        this.loadData(tableEvent);
        break;
      }

      case 'action':
        if (event.action === 'edit' && event.data) {
          this.editRestriction(event.data);
        }
        break;
    }
  }

  fetchRestrictedPasswords() {
    this.loading = true;
    this.passwordRestrictionService.getRestrictedPasswords().subscribe({
      next: (response: any) => {
        const items: RestrictedPassword[] = response?.data || [];
        this.totalRecords = items.length;

        const pageIndex = this.queryModel.page - 1;
        const pageSize = this.queryModel.pageSize;

        this.restrictedPasswords = items.map((item: any, index: number) => ({
          ...item,
          rowIndex: pageIndex * pageSize + index + 1,
          platformLabel: item.platformType === 1 ? 'App' : 'Web',
          statusLabel: item.active ? 'Active' : 'Inactive',
          createdDateTime: item.createdDate,
        }));

        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
      },
    });
  }
  loadData(event: TableLazyLoadEvent) {
    if (event.rows) {
      this.queryModel.pageSize = event.rows;
    }
    if (event.first !== undefined && event.rows) {
      this.queryModel.page = event.first / event.rows + 1;
    }
    this.fetchRestrictedPasswords();
  }

  editRestriction(password: any): void {
    this.selectedPassword = password;
    this.updateForm.setValue({
      platformType: password.platformType,
      active: password.active,
    });
    this.displayDialog = true;
  }
  onSubmit(): void {
    if (this.updateForm.valid) {
      this.isLoading = true;
      const payload = {
        password: this.selectedPassword.password,
        platformType: Number(this.updateForm.value.platformType),
        active: this.updateForm.value.active,
      };

      console.log('Updating Password Restriction:', payload);

      setTimeout(() => {
        this.passwordRestrictionService.updatePasswordRestriction(payload).subscribe({
          next: (response: any) => {
            this.alertService.showResponseAlert(response.body.responseCode, response.body.responseMessage);
            this.isLoading = false;
            this.displayDialog = false;
          },
          error: (err: any) => {
            console.error('Error updating password restriction', err);
            this.alertService.showErrorMessage('Failed to update password restriction.', 'ERROR');
            this.isLoading = false;
          },
        });
      }, 1500);
    }
  }
}
