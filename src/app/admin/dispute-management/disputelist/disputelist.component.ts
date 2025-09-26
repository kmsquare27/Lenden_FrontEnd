import { Component, OnInit, ViewChild } from '@angular/core';
import { DisputeService } from '../dispute.service';
import { TableModule } from 'primeng/table';
import { TableLazyLoadEvent } from 'primeng/table';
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
import { Table } from 'primeng/table';

@Component({
    selector: 'app-dispute-list',
    templateUrl: './disputelist.component.html',
    styleUrls: ['./disputelist.component.scss'],
    imports: [
        CommonModule,
        TableModule,
        FormsModule,
        InputTextModule,
        OverlayPanelModule,
        DropdownModule,
        ReactiveFormsModule,
        SharedModule,
    ]
})
export class DisputeListComponent implements OnInit {
  disputes: any[] = [];
  totalRecords = 0;
  rows = 10;
  first = 1;
  isLoading = false;
  searchQuery = '';
  sortField: string | string[] = 'createdDate';
  sortOrder = 'desc';
  queryModel: ComplainFilter = new ComplainFilter(0, 10);
  allDisputes: any[] = [];
  filteredDisputes: any[] = [];
  showButton = false;
  userRoleId: number | null = null;
  filterForm: FormGroup;

  searchType = 'complainRefNo';
  searchTypeOptions = [
    { name: 'Complain Reference No', value: 'complainRefNo' },
    { name: 'Transaction Reference No', value: 'transactionRefNo' },
  ];

  statusOptions = [
    { name: 'Pending', value: 'Pending' },
    { name: 'Resolved', value: 'Resolved' },
  ];
  private searchSubject = new Subject<{ query: string; type: string }>();
  private initialFormValues: any;

  @ViewChild('dt') dt!: Table;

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

    this.filterForm.get('status')?.valueChanges.subscribe((value) => {
      console.log('Status dropdown value changed:', value);
      if (value) {
        console.log('Selected status name:', value.name);
        console.log('Selected status value:', value.value);
      }
    });

    this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(({ query, type }) => {
        this.queryModel.complainRefNo = null;
        this.queryModel.transactionRefNo = null;
        if (query.trim()) {
          if (type === 'complainRefNo') {
            this.queryModel.complainRefNo = query;
          } else if (type === 'transactionRefNo') {
            this.queryModel.transactionRefNo = query;
          }
        }

        this.applyFilter();
      });
  }

  ngOnInit(): void {
    this.checkRaiseButtonVisibility();
  }

  private checkRaiseButtonVisibility() {
    this.disputeService.fetchAccount().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          const roles = response.data.roleList || [];
          const hasCustomerCareRole = roles.some((role) => {
            const name = role.roleName?.toLowerCase().trim();
            return name === 'customer-care';
          });

          this.showButton = hasCustomerCareRole;
          this.statusOptions = [
            { name: 'Initiated', value: 'Initiated' },
            { name: 'Pending', value: 'Pending' },
            { name: 'Resolved', value: 'Resolved' },
          ];

          this.dt.onLazyLoad.emit(this.dt.createLazyLoadMetadata());
        } else {
          this.alertService.showCommonAlertMessage(
            'Failed to fetch user roles'
          );
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage('Error fetching user roles');
      },
    });
  }

  loadDisputes(): void {
    this.isLoading = true;
    this.disputeService.getDisputes(this.queryModel).subscribe({
      next: (res) => {
        this.allDisputes = res.data.data;
        this.filteredDisputes = [...this.allDisputes];
        this.totalRecords = res.data.totalItems;
        this.isLoading = false;
      },
      error: (err) => {
        this.alertService.showErrorMessage(err);
        this.isLoading = false;
      },
    });
  }

  onSearchInput(): void {
    this.searchSubject.next({
      query: this.searchQuery,
      type: this.searchType,
    });
  }

  onSearchTypeChange(): void {
    if (this.searchQuery.trim()) {
      this.searchSubject.next({
        query: this.searchQuery,
        type: this.searchType,
      });
    }
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.queryModel.complainRefNo = null;
    this.queryModel.transactionRefNo = null;
    this.applyFilter();
  }

  onFilter(op: any, event: any): void {
    const formValue = this.filterForm.value;
    console.log('Filter form value:', formValue);

    if (formValue.fromDate) {
      const fromDate = new Date(formValue.fromDate);
      this.queryModel.fromDate = fromDate;
    }
    if (formValue.toDate) {
      const toDate = new Date(formValue.toDate);
      this.queryModel.toDate = toDate;
    }
    const statusControl = this.filterForm.get('status');
    console.log('Status control before setting:', statusControl?.value);

    if (statusControl?.value) {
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
    this.queryModel.complainRefNo = null;
    this.queryModel.transactionRefNo = null;
    this.searchQuery = '';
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
        saveAs(blob, 'Complain List Report.xlsx');
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  private getParamsBasedOnFormState(): any {
    const formValue = this.filterForm.value;
    const params: any = {};

    // Updated to use selected search type
    if (this.searchQuery.trim()) {
      if (this.searchType === 'complainRefNo') {
        params.complainRefNo = this.searchQuery;
      } else if (this.searchType === 'transactionRefNo') {
        params.transactionRefNo = this.searchQuery;
      }
    }

    if (formValue.fromDate) {
      params.fromDate = formValue.fromDate.toISOString().split('T')[0];
    }
    if (formValue.toDate) {
      params.toDate = formValue.toDate.toISOString().split('T')[0];
    }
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

  loadDisputesLazy(event: TableLazyLoadEvent): void {
    if (event.first !== undefined && event.rows !== undefined && event.rows !== null) {
      this.queryModel.pageNumber = Math.floor(event.first / event.rows);
      this.queryModel.pageSize = event.rows;
    }

    if (event.sortField) {
      this.sortField = Array.isArray(event.sortField) ? event.sortField[0] : event.sortField;
      this.sortOrder = event.sortOrder === 1 ? 'asc' : 'desc';
    }

    this.loadDisputes();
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
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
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
    if (diffInSeconds < 60) {
      return 'Just now';
    }

    return parts.join(' ');
  }
}
