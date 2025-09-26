import { Component, ViewChild } from '@angular/core';
import {
  IMerchantTransaction,
  MerchantTransactionFilter,
} from '../merchant-transaction-monitor.model';
import saveAs from 'file-saver';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { TRANSACTION_STATUS } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantTransactionMonitorService } from '../merchant-transaction-monitor.service';
import { MerchantTransactionFeatureService } from '../../merchant-transaction-feature/merchant-transaction-feature.service';
import { MerchantTransactionCategoryService } from '../../merchant-transaction-category/merchant-transaction-category.service';
import { catchError, forkJoin, of } from 'rxjs';
import {
  DialogService,
  DynamicDialogRef,
} from 'primeng/dynamicdialog';
import { DynamicDetailsPopupComponent } from '../transaction-details-popup/transaction-details-popup.component';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-merchant-transaction-monitor-list',
    templateUrl: './merchant-transaction-monitor-list.component.html',
    styleUrls: ['./merchant-transaction-monitor-list.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class MerchantTransactionMonitorListComponent {
  @ViewChild('dataTable') dataTable: any;
  ref: DynamicDialogRef | undefined;
  queryModel: MerchantTransactionFilter = new MerchantTransactionFilter(0, 10);
  totalSize: number = 0;
  transactionList: IMerchantTransaction[] = [];
  dropdownItems: any[] = [...TRANSACTION_STATUS];
  transactionFeatures: any[] | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];

  constructor(
    private merchantTransactionMonitorService: MerchantTransactionMonitorService,

    protected transactionCategoryService: MerchantTransactionCategoryService,
    protected transactionFeatureService: MerchantTransactionFeatureService,

    private commonService: CommonService,
    private alertService: AlertService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    this.queryModel.transactionCategoryCode = null;
  }

  getDate(date: any) {
    return `${date}`.replace('T', ' ').split('.')[0];
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  onFieldChange(event: string, field: keyof MerchantTransactionFilter) {
    (this.queryModel as Partial<MerchantTransactionFilter>)[field] =
      event.trim();

    if (!(this.queryModel[field] as string)) {
      (this.queryModel as Partial<MerchantTransactionFilter>)[field] = null;
    }
  }

  private getDropDowns() {
    forkJoin({
      categories: this.transactionCategoryService
        .getMerchantTransactionCategoryCodeDropDown()
        .pipe(catchError((error) => of(error))),
      // features: this.chargeService.getFeatureCodeDropDown().pipe(catchError(error => of(error))),
    }).subscribe((res: any) => {
      this.transactionCategories = [
        { transactionCategoryName: 'All', transactionCategoryCode: null },
        ...res.categories.data.data,
      ];
      // this.transactionFeatures = [...res.features.data];
    });
  }

  getTransactionFeaturesByCategory(categoryCode: any) {
    if (categoryCode != null) {
      this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.transactionFeatures = [...res?.body?.data];
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    } else {
      this.transactionFeatures = [];
    }
  }
  show(content: string) {
    // console.log(content);
    this.ref = this.dialogService.open(DynamicDetailsPopupComponent, {
      data: {
        content: content,
      },
      header: 'Dynamic Details',
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  getTransactionHistory() {
    if (this.queryModel.transactionCategoryCode === 'All')
      this.queryModel.transactionCategoryCode = '';
    this.merchantTransactionMonitorService
      .getTransactionList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.transactionList = [...res.data.data];
          } else {
            this.alertService.showAlertMessage(
              res.responseCode,
              res.responseMessage
            );
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getTransactionHistory();
  }

  onFilter() {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel?.fromDate
        ? this.commonService
            .getUTCDate(this.queryModel.fromDate)
            .toISOString()
            .split('T')[0]
        : null;
      this.queryModel.toDate = this.queryModel?.toDate
        ? this.commonService
            .getUTCDate(this.queryModel.toDate)
            .toISOString()
            .split('T')[0]
        : null;
    }

    if (
      this.queryModel.userIdentity ||
      (this.queryModel.fromDate && this.queryModel.toDate) ||
      this.queryModel.transactionCategoryCode ||
      !this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionCategoryName ||
      this.queryModel.amount ||
      this.queryModel.senderWalletNo ||
      this.queryModel.receiverWalletNo ||
      this.queryModel.transactionRefNo ||
      this.queryModel.transactionStatus
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      if (this.dataTable) {
        this.dataTable.reset();
      }
    }
  }

  onReset() {
    this.queryModel = new MerchantTransactionFilter(0, 10);
    this.getTransactionHistory();
    if (this.dataTable) {
      this.dataTable.reset();
    }
  }

  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    this.merchantTransactionMonitorService
      .exportTransactionHistory(model)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.queryModel.pageSize = 10;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File(
      [blob],
      'Merchant Transaction History Report' + '.xlsx',
      { type: 'application/vnd.ms.excel' }
    );
    saveAs(file);
  }
}
