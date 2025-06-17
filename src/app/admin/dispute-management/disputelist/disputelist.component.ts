import { Component, OnInit } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { DisputeService } from '../dispute.service';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ComplainFilter } from '../dispute-management.model';
import { InputTextModule } from 'primeng/inputtext';
import { Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { DropdownModule } from 'primeng/dropdown';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { SharedModule } from 'src/app/shared/shared.module';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-dispute-list',
  templateUrl: './disputelist.component.html',
  styleUrls: ['./disputelist.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    FormsModule,
    InputTextModule,
    OverlayPanelModule,
    DropdownModule,
    ReactiveFormsModule,
    SharedModule,
  ],
})
export class DisputeListComponent implements OnInit {
  disputes: any[] = [];
  totalRecords = 0;
  rows = 10;
  first = 1;
  isLoading = false;
  searchQuery = '';
  sortField = 'createdDate';
  sortOrder = 'desc';
  queryModel: ComplainFilter = new ComplainFilter(1, 10);
  allDisputes: any[] = [];
  filteredDisputes: any[] = [];
  showButton = false;
  userRoleId: number | null = null;
  filterForm: FormGroup;
  statusOptions = [
    { name: 'Pending', value: 'Pending' },
    { name: 'Resolved', value: 'Resolved' },
  ];
  private searchSubject = new Subject<string>();
  private initialFormValues: any;

  constructor(
    private disputeService: DisputeService,
    private alertService: AlertService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      fromDate: [null],
      toDate: [null],
      status: [null],
    });
    this.initialFormValues = this.filterForm.value;

    // Subscribe to status changes
    this.filterForm.get('status')?.valueChanges.subscribe((value) => {
      console.log('Status dropdown value changed:', value);
      if (value) {
        console.log('Selected status name:', value.name);
        console.log('Selected status value:', value.value);
      }
    });

    // Setup debounced search
    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe((value) => {
        this.queryModel.complainRefNo = value;
        this.queryModel.transactionRefNo = value;
        this.applyFilter();
      });
  }

  ngOnInit(): void {
    this.fetchAccountAndSetRole();
    this.checkRaiseButtonVisibility();
    this.loadDisputes();
  }

  private fetchAccountAndSetRole(): void {
    this.disputeService.fetchAccount().subscribe({
      next: (account) => {
        const roleId = account.data?.roleList?.[0]?.roleId;
        this.userRoleId = roleId ?? null;
        this.loadDisputes();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }
  private checkRaiseButtonVisibility() {
    this.disputeService.fetchAccount().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          const roles = response.data.roleList || [];
          console.log(
            'Fetched Roles:',
            roles.map((role) => role.roleName)
          );

          const hasCustomerCareRole = roles.some((role) => {
            const name = role.roleName?.toLowerCase().trim();
            console.log('Checking role:', name);
            return name === 'customer-care';
          });

          this.showButton = hasCustomerCareRole;

          // Update status options based on role
          if (hasCustomerCareRole) {
            this.statusOptions = [
              { name: 'Initiated', value: 'Initiated' },
              { name: 'Pending', value: 'Pending' },
              { name: 'Resolved', value: 'Resolved' },
            ];
          } else {
            this.statusOptions = [
              { name: 'Pending', value: 'Pending' },
              { name: 'Resolved', value: 'Resolved' },
            ];
          }
        } else {
          this.alertService.showCommonAlertMessage(
            'Failed to fetch user roles'
          );
        }
      },
      error: (error) => {
        console.error('Error fetching account:', error);
        this.alertService.showCommonAlertMessage('Error fetching user roles');
      },
    });
  }

  loadDisputes(): void {
    this.isLoading = true;
    console.log('Loading disputes with query model:', this.queryModel);

    this.disputeService.getDisputes(this.queryModel).subscribe({
      next: (res) => {
        this.allDisputes = res.data.data;
        this.filteredDisputes = [...this.allDisputes];
        this.totalRecords = this.filteredDisputes.length;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  getStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'Initiated';
      case 1:
        return 'Pending';
      case 2:
        return 'Resolved';
      default:
        return 'Unknown';
    }
  }

  getStatusClass(status: number): string {
    switch (status) {
      case 0:
        return 'status-initiated';
      case 1:
        return 'status-pending';
      case 2:
        return 'status-resolved';
      default:
        return '';
    }
  }
  getElapsedTimeDisplay(createdDate: string | Date): string {
    const created = new Date(createdDate);
    const now = new Date();
    const diffInMs = now.getTime() - created.getTime();

    // Calculate all time units
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    // Calculate remaining hours and minutes after days
    const remainingHours = diffInHours % 24;
    const remainingMinutes = diffInMinutes % 60;

    const parts = [];

    if (diffInDays > 0) {
      parts.push(`${diffInDays} day${diffInDays !== 1 ? 's' : ''}`);
    }

    if (remainingHours > 0) {
      parts.push(`${remainingHours} hr${remainingHours !== 1 ? 's' : ''}`);
    }

    if (remainingMinutes > 0 || (diffInDays === 0 && diffInHours === 0)) {
      parts.push(`${remainingMinutes} min${remainingMinutes !== 1 ? 's' : ''}`);
    }

    // If less than a minute, show "Just now" or "Less than a minute"
    if (diffInSeconds < 60) {
      return 'Just now';
    }

    return parts.join(' ');
  }

  onSearchInput(): void {
    this.searchSubject.next(this.searchQuery);
  }

  onFilter(op: any, event: any): void {
    const formValue = this.filterForm.value;
    console.log('Filter form value:', formValue);

    // Update query model with form values
    if (formValue.fromDate) {
      const fromDate = new Date(formValue.fromDate);
      this.queryModel.fromDate = fromDate;
    }
    if (formValue.toDate) {
      const toDate = new Date(formValue.toDate);
      this.queryModel.toDate = toDate;
    }

    // Handle status value
    const statusControl = this.filterForm.get('status');
    console.log('Status control before setting:', statusControl?.value);

    if (statusControl?.value) {
      // Map status name to numeric value as string
      const statusMap: { [key: string]: string } = {
        Initiated: '0',
        Pending: '1',
        Resolved: '2',
      };
      this.queryModel.complainStatus =
        statusMap[statusControl.value.name] ?? null;
      console.log('Setting complainStatus to:', this.queryModel.complainStatus);
    } else {
      this.queryModel.complainStatus = null;
      console.log('No status selected, setting complainStatus to null');
    }

    console.log('Final query model:', this.queryModel);
    this.applyFilter();
    op.hide();
  }

  onStatusChange(event: any): void {
    console.log('Dropdown changed:', event.value);
    if (event.value) {
      console.log('Selected status name:', event.value.name);
      console.log('Selected status value:', event.value.value);
      // Update the form control value
      this.filterForm.get('status')?.setValue(event.value);
      console.log(
        'Form status after update:',
        this.filterForm.get('status')?.value
      );
    }
  }

  onReset(op: any, event: any): void {
    this.filterForm.reset();
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.queryModel.complainStatus = null;
    this.applyFilter();
    op.hide();
  }

  applyFilter(): void {
    console.log('Applying filter with query model:', this.queryModel);
    this.loadDisputes();
  }

  toggleSort(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.loadDisputes();
  }
  viewDisputeDetails(dispute: any) {
    this.router.navigate(
      ['admin/complain/dispute-details', dispute.complainRefNo],
      {
        state: { disputeData: dispute },
      }
    );
  }
  navigateToRaiseComplaint() {
    this.router.navigate(['admin/complain/create']);
  }

  export() {
    const params = this.getParamsBasedOnFormState();
    this.disputeService.exportDisputes(params).subscribe({
      next: (blob) => {
        saveAs(blob, 'Dispute List Report.xlsx');
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  private getParamsBasedOnFormState(): any {
    const formValue = this.filterForm.value;
    const params: any = {};

    // Add search query if it exists
    if (this.searchQuery) {
      params.complainRefNo = this.searchQuery;
      params.transactionRefNo = this.searchQuery;
    }

    // Add date filters if they exist
    if (formValue.fromDate) {
      params.fromDate = formValue.fromDate.toISOString().split('T')[0];
    }
    if (formValue.toDate) {
      params.toDate = formValue.toDate.toISOString().split('T')[0];
    }

    // Add status if it exists and map to numeric value as string
    if (formValue.status) {
      const statusMap: { [key: string]: string } = {
        Initiated: '0',
        Pending: '1',
        Resolved: '2',
      };
      params.complainStatus = statusMap[formValue.status.name] ?? null;
    }

    return params;
  }
}
