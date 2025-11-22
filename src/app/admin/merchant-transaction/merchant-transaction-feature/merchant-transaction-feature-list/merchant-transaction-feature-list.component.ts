import { HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute, Router, ParamMap, Data } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { filter, switchMap, Observable, combineLatest, tap } from 'rxjs';
import {
  ITEM_DELETED_EVENT,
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
  IMerchantTransactionCategoryFilter,
  IMerchantTransactionCategory,
} from '../../merchant-transaction-category/merchant-transaction-category.model';
import { MerchantTransactionCategoryService } from '../../merchant-transaction-category/merchant-transaction-category.service';
import {
  IMerchantTransactionFeatureFilter,
  IMerchantTransactionFeature,
} from '../merchant-transaction-feature.model';
import { MerchantTransactionFeatureService } from '../merchant-transaction-feature.service';

@Component({
    selector: 'app-merchant-transaction-feature-list',
    templateUrl: './merchant-transaction-feature-list.component.html',
    styleUrls: ['./merchant-transaction-feature-list.component.scss'],
    standalone: false
})
export class MerchantTransactionFeatureListComponent {
  categoryQueryModel: IMerchantTransactionCategoryFilter =
    new IMerchantTransactionCategoryFilter(0, -1);
  transactionCategories: IMerchantTransactionCategory[] = [];

  queryModel: IMerchantTransactionFeatureFilter =
    new IMerchantTransactionFeatureFilter(0, 10);
  transactionFeatures: IMerchantTransactionFeature[] | any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;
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
    protected transactionFeatureService: MerchantTransactionFeatureService,
    protected transactionCategoryService: MerchantTransactionCategoryService
  ) {}

  // trackId = (_index: number, item: IMerchantTransactionFeature): number => this.transactionFeatureService.getMerchantTransactionFeatureIdentifier(item);

  ngOnInit(): void {
    this.getMerchantTransactionCategories();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getMerchantTransactionCategories() {
    this.transactionCategoryService.query(this.categoryQueryModel).subscribe({
      next: (res: any) => {
        this.transactionCategories = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected getList() {
    this.transactionFeatureService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.transactionFeatures = [...res.data.data];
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
      this.queryModel.featureName ||
      this.queryModel.featureCode ||
      this.queryModel.transactionCategoryCode ||
      (this.queryModel.fromDate && this.queryModel.toDate)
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
    this.queryModel = new IMerchantTransactionFeatureFilter(0, 10);
    this.getList();
    op.hide();
  }

  protected delete(id: any) {
    this.confirmationService.confirm({
      message:
        'Are you sure that you want to delete this MerchantTransaction Feature?',
      header: 'Delete MerchantTransaction Feature',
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
