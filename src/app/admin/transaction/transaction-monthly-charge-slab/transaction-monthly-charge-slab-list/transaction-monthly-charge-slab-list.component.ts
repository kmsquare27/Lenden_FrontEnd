import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TransactionConfigSelectorService } from '../../transaction-config-selector/transaction-config-selector.service';
import {
  ITransactionMonthlyChargeSlab,
  ITransactionMonthlyChargeSlabFilter,
} from '../transaction-monthly-charge-slab.model';
import { TransactionMonthlyChargeSlabService } from '../transaction-monthly-charge-slab.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-transaction-monthly-charge-slab-list',
    templateUrl: './transaction-monthly-charge-slab-list.component.html',
    styleUrls: ['./transaction-monthly-charge-slab-list.component.scss'],
    standalone: false
})
export class TransactionMonthlyChargeSlabListComponent {
  queryModel: ITransactionMonthlyChargeSlabFilter =
    new ITransactionMonthlyChargeSlabFilter(0, 10);
  transactionMonthlyChargeSlabs: ITransactionMonthlyChargeSlab[] | any[] = [];
  isLoading = false;
  configSelectors: any = [];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;

  fromDate: string | null = null;
  toDate: string | null = null;

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private transactionConfigSelectorService: TransactionConfigSelectorService,
    protected transactionMonthlyChargeSlabService: TransactionMonthlyChargeSlabService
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
        console.log(err);
      },
    });
  }

  getConfigSelectors() {
    const model = new ITransactionMonthlyChargeSlabFilter(0, -1);
    this.transactionConfigSelectorService.query(model).subscribe({
      next: (res: any) => {
        this.configSelectors = [...res.data.data];
        console.log(this.configSelectors);
      },
      error: (err: any) => {
        console.log(err);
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
    this.queryModel = new ITransactionMonthlyChargeSlabFilter(0, 10);
    this.getList();
    op.hide();
  }
}
