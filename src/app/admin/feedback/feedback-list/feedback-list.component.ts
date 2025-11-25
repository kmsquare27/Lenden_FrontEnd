import { AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { QueryModel } from 'src/app/shared/common/query.model';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { FeedbackDetailsComponent } from '../feedback-details/feedback-details.component';
import { FeedbackService } from '../feedback.service';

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
  standalone: false,
})
export class FeedbackListComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  @ViewChild('ratingTemplate') ratingTemplate!: TemplateRef<any>;

  tableConfig!: DataTableConfig;
  queryModel: IFeedbackFilter = new IFeedbackFilter(0, 10);
  feedbackList: any[] = [];
  totalSize = 0;
  loading = false;
  userType: any;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  customTemplates: { [key: string]: TemplateRef<any> } = {};
  $unsubscribe = new Subject<void>();

  ref: DynamicDialogRef | undefined;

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
      this.initializeTableConfig();
      this.getList();
    });
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  ngAfterViewInit(): void {
    // Set up custom templates after view initialization
    if (this.ratingTemplate) {
      this.customTemplates['ratingTemplate'] = this.ratingTemplate;
    }
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'feedback-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'userIdentity',
          header: 'User Identity',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'improveArea',
          header: 'Service/Area',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'details',
          header: 'Comments',
          minWidth: '200px',
          filterable: false,
          dataType: 'long-text',
          remarksThreshold: 50,
          remarksShowEllipsis: true,
          remarksButtonLabel: 'View More',
          remarksPopoverTitle: 'Feedback Comments',
          remarksButtonConfig: { severity: 'secondary', link: true },
        },
        {
          field: 'submitDate',
          header: 'Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'rating',
          header: 'Rating',
          width: '150px',
          filterable: false,
          templateRef: 'ratingTemplate',
        },
      ],
      features: {
        pagination: true,
        globalSearch: false,
        rowSelection: false,
        clickableRows: false,
        columnReorder: false,
        columnResize: false,
        columnToggle: false,
        statePersistence: false,
        export: false,
        filter: true,
        create: false,
        stripedRows: false,
        gridLines: false,
        rowHover: true,
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 20, 30, 50, 100],
        showCurrentPageReport: true,
        currentPageReportTemplate: 'Showing {first} to {last} of {totalRecords} entries',
      },
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No feedbacks found.',
      card: {
        enabled: true,
        title: `${this.userType ? this.userType.charAt(0).toUpperCase() + this.userType.slice(1) : ''} Feedback`,
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.feedbackService
      .query(this.userType, this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.body.data.currentPage;
            this.queryModel.pageSize = res.body.data.pageSize;
            this.totalSize = res.body.data.totalItems;
            // Add row index
            this.feedbackList = res.body.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
          } else {
            this.alertService.showAlertMessage(res.body.responseCode, res.body.responseMessage);
          }
          this.loading = false;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
          this.loading = false;
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getList();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'rowClick':
        if (event.data?.details) {
          this.show(event.data.details);
        }
        break;
    }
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

  // Advanced filter toggle
  toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'rating',
          label: 'Rating',
          type: 'select',
          options: [
            { label: '1 Star', value: 1 },
            { label: '2 Stars', value: 2 },
            { label: '3 Stars', value: 3 },
            { label: '4 Stars', value: 4 },
            { label: '5 Stars', value: 5 },
          ],
        },
        { key: 'fromDate', label: 'From Date', type: 'date' },
        { key: 'toDate', label: 'To Date', type: 'date' },
      ];
      this.initialFilterValues = {
        rating: this.queryModel.rating || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new IFeedbackFilter(current.pageNumber, current.pageSize);
    this.queryModel.rating = f['rating'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new IFeedbackFilter(0, 10);
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  getUserTypeLabel(userTypeValue: number): string {
    return this.userTypeMap[userTypeValue] || 'Unknown';
  }
}
