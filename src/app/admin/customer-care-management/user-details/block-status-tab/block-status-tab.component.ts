import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { QueryModel } from 'src/app/shared/common/query.model';
import { CommonService } from 'src/app/shared/services/common.service';

const ITEMS_PER_PAGE = 10;

interface UnblockItem {
  id?: string | number;
  blockType?: string;
  blockReason?: string;
  blockDate?: string;
  blockStatus?: string;
  unblockDate?: string;
  unblockReason?: string;
  requestedBy?: string;
  approvedBy?: string;
  comments?: string;
}

@Component({
  selector: 'app-block-status-tab',
  templateUrl: './block-status-tab.component.html',
  styleUrls: ['./block-status-tab.component.scss']
})
export class BlockStatusTabComponent implements OnInit, OnDestroy {
  @Input() userDetails: any = {};
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  unblockList: UnblockItem[] = [];
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Pagination
  first: number = 0;
  rows: number = ITEMS_PER_PAGE;
  totalRecords: number = 0;
  queryModel: QueryModel = new QueryModel(0, ITEMS_PER_PAGE);

  // Filter options
  filterOptions = {
    blockType: '',
    blockStatus: '',
    fromDate: null as any,
    toDate: null as any
  };

  blockTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Account Block', value: 'Account Block' },
    { label: 'Transaction Block', value: 'Transaction Block' },
    { label: 'Login Block', value: 'Login Block' }
  ];

  blockStatusOptions = [
    { label: 'All Status', value: '' },
    { label: 'Blocked', value: 'Blocked' },
    { label: 'Unblocked', value: 'Unblocked' },
    { label: 'Pending', value: 'Pending' }
  ];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadUnblockList();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadUnblockList(event?: LazyLoadEvent): void {
    if (!this.userIdentity) {
      return;
    }

    // this.isDataLoading = true;
    // this.hasError = false;
    // this.errorMessage = '';

    // Update query model with pagination parameters
    if (event) {
      this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) };
      this.first = event.first || 0;
      this.rows = event.rows || 10;
    }

    // this.customerCareService
    //   .getUnblockList(this.userIdentity)
    //   .pipe(takeUntil(this.unsubscribe$))
    //   .subscribe({
    //     next: (response) => {
    //       this.isDataLoading = false;

    //       if (response && response.responseCode === 'S100000') {
    //         this.unblockList = response.data?.data || [];
    //         this.totalRecords = response.data?.totalItems || 0;
    //       } else {
    //         this.hasError = true;
    //         this.errorMessage = response?.responseMessage || 'Failed to load block status';
    //         this.alertService.showErrorMessage(this.errorMessage);
    //       }
    //     },
    //     error: (error) => {
    //       this.isDataLoading = false;
    //       this.hasError = true;
    //       this.errorMessage = 'An error occurred while loading block status';
    //       this.unblockList = [];
    //       this.totalRecords = 0;
    //       // console.error('Block status error:', error);
    //       // this.alertService.showErrorMessage(this.errorMessage);
    //     }
    //   });
  }

  onPageChange(event: LazyLoadEvent): void {
    this.loadUnblockList(event);
  }

  retryLoad(): void {
    this.first = 0;
    this.queryModel = new QueryModel(0, 10);
    this.loadUnblockList();
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'blocked':
      case 'active':
        return 'badge-danger';
      case 'unblocked':
      case 'resolved':
        return 'badge-success';
      case 'pending':
        return 'badge-warning';
      default:
        return 'badge-secondary';
    }
  }

  formatDate(date: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString() + ' ' + new Date(date).toLocaleTimeString();
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    if (this.filterOptions?.fromDate && this.filterOptions?.toDate) {
      this.filterOptions.fromDate = new Date(this.filterOptions.fromDate);
      this.filterOptions.toDate = new Date(this.filterOptions.toDate);

      this.filterOptions.fromDate = this.filterOptions.fromDate
        ? this.filterOptions.fromDate.toISOString().split('T')[0]
        : null;
      this.filterOptions.toDate = this.filterOptions.toDate
        ? this.filterOptions.toDate.toISOString().split('T')[0]
        : null;
    }

    this.first = 0;
    this.queryModel = new QueryModel(0, ITEMS_PER_PAGE);
    this.loadUnblockList();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.filterOptions = {
      blockType: '',
      blockStatus: '',
      fromDate: null,
      toDate: null
    };
    this.first = 0;
    this.queryModel = new QueryModel(0, ITEMS_PER_PAGE);
    this.loadUnblockList();
    op.hide();
  }

  protected loadData(event: LazyLoadEvent): void {
    this.loadUnblockList(event);
  }
}
