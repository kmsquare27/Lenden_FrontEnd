import { HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router, ActivatedRoute, ParamMap, Data } from '@angular/router';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Observable, combineLatest, tap, switchMap } from 'rxjs';
import { SORT, DEFAULT_SORT_DATA, ASC, DESC } from 'src/app/config/navigation.constants';
import { ITEMS_PER_PAGE, TOTAL_COUNT_RESPONSE_HEADER, PAGE_HEADER } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IMerchantTransactionCategoryFilter, IMerchantTransactionCategory } from '../merchant-transaction-category.model';
import { MerchantTransactionCategoryService } from '../merchant-transaction-category.service';

@Component({
  selector: 'app-merchant-transaction-category-list',
  templateUrl: './merchant-transaction-category-list.component.html',
  styleUrls: ['./merchant-transaction-category-list.component.scss']
})
export class MerchantTransactionCategoryListComponent {

  queryModel: IMerchantTransactionCategoryFilter = new IMerchantTransactionCategoryFilter(0, 10);
  transactionCategories: IMerchantTransactionCategory[] | any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ]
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
    protected transactionCategoryService: MerchantTransactionCategoryService,
  ) { }

  ngOnInit(): void { }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.transactionCategoryService.query(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.transactionCategories = [...res.data.data];
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    
    if (
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionCategoryName ||
      this.queryModel.status ||
      (this.queryModel.fromDate &&
      this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.toggle(event);
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IMerchantTransactionCategoryFilter(0, -1);
    this.getList();
    op.toggle(event);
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
      }
    });
  }
}
