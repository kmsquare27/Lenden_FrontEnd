import { HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router, ActivatedRoute, ParamMap, Data } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Observable, combineLatest, tap, switchMap } from 'rxjs';
import {
  SORT,
  DEFAULT_SORT_DATA,
  ASC,
  DESC,
} from 'src/app/config/navigation.constants';
import {
  ITEMS_PER_PAGE,
  PAGE_HEADER,
  TOTAL_COUNT_RESPONSE_HEADER,
} from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IBillingIntegration,
  IBillingIntegrationFilter,
} from '../billing-integration.model';
import {
  BillingIntegrationService,
  EntityArrayResponseType,
} from '../billing-integration.service';

@Component({
    selector: 'app-billing-integration-list',
    templateUrl: './billing-integration-list.component.html',
    styleUrls: ['./billing-integration-list.component.scss'],
    standalone: false
})
export class BillingIntegrationListComponent {
  billingIntegrations: IBillingIntegration[] | any[] = [];
  queryModel: IBillingIntegrationFilter = new IBillingIntegrationFilter(0, 10);
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  priority = [
    { name: 'Low', value: 1 },
    { name: 'Medium', value: 2 },
    { name: 'High', value: 3 },
  ];

  status: any = [
    { name: 'Active', value: 1 },
    { name: 'Inactive', value: 2 },
  ];

  aggregators: any = [
    { aggregatorName: 'Ek Pay', aggregatorCode: '101' },
    { aggregatorName: 'SSL WIRELESS', aggregatorCode: '102' },
  ];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected billingIntegrationService: BillingIntegrationService
  ) {}

  ngOnInit(): void {
    this.getAggregatorList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  getAggregatorList() {
    this.commonService.aggregatorList().subscribe({
      next: (res: any) => {
        this.aggregators = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getLabel(type: any, value: any) {
    return type.find((el: any) => el.value === value)?.name;
  }
  getAggregatorLabel(type: any, value: any) {
    return type.find((el: any) => el.aggregatorCode === value)?.aggregatorName;
  }

  protected getList(): void {
    this.billingIntegrationService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.billingIntegrations = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate || this.queryModel.toDate) {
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
      this.queryModel.featureCode ||
      this.queryModel.aggregatorCode ||
      this.queryModel.priority ||
      this.queryModel.status ||
      this.queryModel.fromDate ||
      this.queryModel.toDate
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
    this.queryModel = new IBillingIntegrationFilter(0, 10);
    this.getList();
    op.hide();
  }

  protected delete(id: any) {
    this.confirmationService.confirm({
      message: 'Are you sure that you want to delete this user?',
      header: 'Delete User',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__reject',
      acceptButtonStyleClass: 'confirm-dialog__accept',
      accept: () => {
        this.alertService.showSuccessMessage();
      },
      reject: () => {
        this.alertService.showWarningMessage();
      },
    });
  }
}
