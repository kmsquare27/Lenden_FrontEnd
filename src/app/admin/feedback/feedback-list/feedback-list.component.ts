import { Component, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { QueryModel } from 'src/app/shared/common/query.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CustomerService } from '../../customer/customer.service';
import { MerchantService } from '../../merchant/merchant.service';
import { FeedbackService } from '../feedback.service';

import {
  DynamicDialogModule,
  DialogService,
  DynamicDialogRef,
} from 'primeng/dynamicdialog';
import { FeedbackDetailsComponent } from '../feedback-details/feedback-details.component';

export class IFeedbackFilter extends QueryModel {
  userIdentity?: string | null;
  fromDate?: any | null;
  toDate?: any | null;
  rating?: any | null;
  userType?: any | null;
}

@Component({
  selector: 'app-feedback-list',
  templateUrl: './feedback-list.component.html',
  styleUrls: ['./feedback-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class FeedbackListComponent {
  ref: DynamicDialogRef | undefined;
  queryModel: IFeedbackFilter = new IFeedbackFilter(0, 10);
  feedbackList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  userType: any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  // Single source of truth for user types
  private userTypes = [
    { label: 'Customer', value: 1 },
    { label: 'Merchant', value: 2 },
    { label: 'Agent', value: 3 },
    { label: 'Distributor', value: 4 },
    { label: 'DSO', value: 5 },
    { label: 'Self', value: 6 },
    { label: 'Admin', value: 7 },
    { label: 'Personal Retail A/C', value: 8 },
    { label: 'Unregistered User', value: -1 },
  ];

  // Filter options with "All" option
  userTypeOptions = [{ label: 'All', value: null }, ...this.userTypes];

  // User type mapping for display (generated from userTypes array)
  userTypeMap: { [key: number]: string } = this.userTypes.reduce(
    (map, type) => {
      map[type.value] = type.label;
      return map;
    },
    {} as { [key: number]: string }
  );

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private feedbackService: FeedbackService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  ngOnInit() {
    this.activatedRoute.params.subscribe((params) => {
      this.userType = params['userType'];
      this.queryModel = new IFeedbackFilter(0, 10);
      // Remove direct getList() call - let lazy loading handle it
    });
  }

  show(content: string) {
    this.ref = this.dialogService.open(FeedbackDetailsComponent, {
      data: {
        content: content,
      },
      header: 'Feedback Details',
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.feedbackService.query(this.userType, this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.feedbackList = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : '';
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : '';
    }

    if (
      (this.queryModel.fromDate && this.queryModel.toDate) ||
      this.queryModel.rating ||
      this.queryModel.userType ||
      this.queryModel.userIdentity
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IFeedbackFilter(0, 10);
    this.getList();
    op.hide();
  }

  getUserTypeLabel(userTypeValue: number): string {
    return this.userTypeMap[userTypeValue] || 'Unknown';
  }
}
