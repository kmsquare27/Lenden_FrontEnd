import { HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute, Router, ParamMap, Data } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { filter, switchMap, Observable, combineLatest, tap } from 'rxjs';
import { ITEM_DELETED_EVENT, SORT, DEFAULT_SORT_DATA, ASC, DESC } from 'src/app/config/navigation.constants';
import { ITEMS_PER_PAGE, PAGE_HEADER, TOTAL_COUNT_RESPONSE_HEADER } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITransactionCategory, ITransactionCategoryFilter } from '../../transaction-category/transaction-category.model';
import { TransactionCategoryService } from '../../transaction-category/transaction-category.service';
import { ITransactionFeature, ITransactionFeatureFilter } from '../transaction-feature.model';
import { TransactionFeatureService, EntityArrayResponseType } from '../transaction-feature.service';
import { UserType } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-transaction-feature-list',
    templateUrl: './transaction-feature-list.component.html',
    styleUrls: ['./transaction-feature-list.component.scss'],
    standalone: false
})
export class TransactionFeatureListComponent {

  categoryQueryModel: ITransactionCategoryFilter = new ITransactionCategoryFilter(0, -1);
  transactionCategories: ITransactionCategory[]  = [];

  queryModel: ITransactionFeatureFilter = new ITransactionFeatureFilter(0, 10);
  transactionFeatures: ITransactionFeature[] | any[] = [];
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

  readonly userTypes = UserType;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected transactionFeatureService: TransactionFeatureService,
    protected transactionCategoryService: TransactionCategoryService,
  ) {}

  trackId = (_index: number, item: ITransactionFeature): number => this.transactionFeatureService.getTransactionFeatureIdentifier(item);

  ngOnInit(): void {
    this.getTransactionCategories()
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getTransactionCategories() {
    this.transactionCategoryService.query(this.categoryQueryModel)
      .subscribe({
        next: (res: any) => {
          this.transactionCategories = [...res.data.data];
        },
        error: (err: any) => {
          console.log(err); 
        }
      });
  }

  protected getList() {
    this.transactionFeatureService.query(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.transactionFeatures = [...res.data.data];
        },
        error: (err: any) => {
          console.log(err); 
        }
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }


    if (
      this.queryModel.featureName || 
      this.queryModel.featureCode || 
      this.queryModel.transactionCategoryCode || 
      this.queryModel.userType ||
      this.queryModel.isActive  ||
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
    this.queryModel = new ITransactionFeatureFilter(0, 10);
    this.getList();
    op.hide();
  }


  protected delete(id: any) {
    this.confirmationService.confirm({
      message: 'Are you sure that you want to delete this Transaction Feature?',
      header: 'Delete Transaction Feature',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__reject',
      acceptButtonStyleClass: 'confirm-dialog__accept',
      accept: () => {
        this.alertService.showSuccessMessage();
      },
      reject: () => {
        this.alertService.showWarningMessage();
      }
    });
  }

  
}
