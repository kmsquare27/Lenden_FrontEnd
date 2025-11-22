import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantTransactionFeatureService } from '../../merchant-transaction-feature/merchant-transaction-feature.service';
import {
  IMerchantTransactionAmountChargeSlabFilter,
  IMerchantTransactionAmountChargeSlab,
} from '../merchant-transaction-amount-charge-slab.model';
import { MerchantTransactionAmountChargeSlabService } from '../merchant-transaction-amount-charge-slab.service';

@Component({
    selector: 'app-merchant-transaction-amount-charge-slab-list',
    templateUrl: './merchant-transaction-amount-charge-slab-list.component.html',
    styleUrls: ['./merchant-transaction-amount-charge-slab-list.component.scss'],
    standalone: false
})
export class MerchantTransactionAmountChargeSlabListComponent {
  queryModel: IMerchantTransactionAmountChargeSlabFilter =
    new IMerchantTransactionAmountChargeSlabFilter(0, 10);
  transactionAmountChargeSlabs: IMerchantTransactionAmountChargeSlab[] | any[] =
    [];
  isLoading = false;
  transactionFeatures: any[] = [];

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private transactionFeaturesService: MerchantTransactionFeatureService,
    protected transactionAmountChargeSlabService: MerchantTransactionAmountChargeSlabService
  ) {}

  ngOnInit(): void {
    this.getFeatureCode();
  }

  protected getList() {
    this.transactionAmountChargeSlabService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.transactionAmountChargeSlabs = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  private getFeatureCode() {
    this.transactionFeaturesService
      .getFeatureCodeDropDown()
      .subscribe((res: any) => {
        this.transactionFeatures = [...res.data];
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }
  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.transactionFeatureCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IMerchantTransactionAmountChargeSlabFilter(0, 10);

    this.getList();
    op.hide();
  }
}
