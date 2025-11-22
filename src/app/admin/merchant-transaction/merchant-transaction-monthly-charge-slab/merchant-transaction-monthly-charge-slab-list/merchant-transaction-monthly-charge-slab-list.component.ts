import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantTransactionConfigSelectorService } from '../../merchant-transaction-config-selector/merchant-transaction-config-selector.service';
import {
  IMerchantTransactionMonthlyChargeSlabFilter,
  IMerchantTransactionMonthlyChargeSlab,
} from '../merchant-transaction-monthly-charge-slab.model';
import { MerchantTransactionMonthlyChargeSlabService } from '../merchant-transaction-monthly-charge-slab.service';

@Component({
    selector: 'app-merchant-transaction-monthly-charge-slab-list',
    templateUrl: './merchant-transaction-monthly-charge-slab-list.component.html',
    styleUrls: ['./merchant-transaction-monthly-charge-slab-list.component.scss'],
    standalone: false
})
export class MerchantTransactionMonthlyChargeSlabListComponent {
  queryModel: IMerchantTransactionMonthlyChargeSlabFilter =
    new IMerchantTransactionMonthlyChargeSlabFilter(0, 10);
  transactionMonthlyChargeSlabs:
    | IMerchantTransactionMonthlyChargeSlab[]
    | any[] = [];
  isLoading = false;
  configSelectors: any = [];

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private transactionConfigSelectorService: MerchantTransactionConfigSelectorService,
    protected transactionMonthlyChargeSlabService: MerchantTransactionMonthlyChargeSlabService
  ) {}

  ngOnInit(): void {
    this.getConfigSelectors();
  }

  protected getList() {
    this.transactionMonthlyChargeSlabService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.transactionMonthlyChargeSlabs = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getConfigSelectors() {
    const model = new IMerchantTransactionMonthlyChargeSlabFilter(0, -1);
    this.transactionConfigSelectorService.query(model).subscribe({
      next: (res: any) => {
        this.configSelectors = [...res.data.data];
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
    if (this.queryModel.selectorCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IMerchantTransactionMonthlyChargeSlabFilter(0, 10);

    this.getList();
    op.hide();
  }
}
