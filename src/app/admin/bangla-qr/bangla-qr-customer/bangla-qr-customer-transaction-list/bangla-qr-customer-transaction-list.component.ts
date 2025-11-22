import { Component, OnInit } from '@angular/core';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TableLazyLoadEvent } from 'primeng/table';
import { TRANSACTION_STATUS } from '../../../../shared/common/common.constant';
import { ChargeService } from '../../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../../transaction/transaction-feature/transaction-feature.service';
import { CommonService } from '../../../../shared/services/common.service';
import { AlertService } from '../../../../shared/services/alert.service';
import { catchError, forkJoin, of } from 'rxjs';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { DynamicDetailsPopupComponent } from '../../../transaction/transaction-monitor/transaction-details-popup/transaction-details-popup.component';
import saveAs from 'file-saver';
import {
  BanglaQrCustomerTransactionFilter,
  IBanglaQrCustomerTransaction,
} from '../bangla-qr-customer.model';
import { BanglaQrCustomerService } from '../bangla-qr-customer.service';

@Component({
    selector: 'app-bangla-qr-customer-transaction-list',
    templateUrl: './bangla-qr-customer-transaction-list.component.html',
    styleUrls: ['./bangla-qr-customer-transaction-list.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class BanglaQrCustomerTransactionListComponent implements OnInit {
  ref: DynamicDialogRef | undefined;
  queryModel: BanglaQrCustomerTransactionFilter =
    new BanglaQrCustomerTransactionFilter(0, 10);
  totalSize: number = 0;
  transactionList: IBanglaQrCustomerTransaction[] = [];
  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];
  dropdownItems: any[] = [
    { value: 0, label: 'Transaction Initiated' },
    { value: 1, label: 'Transaction Successful' },
    { value: 2, label: 'Transaction Pending' },
    { value: 3, label: 'Transaction Failed' },
    { value: 4, label: 'Transaction Pending' },
  ];
  transactionFeatures: any[] | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    private banglaQrCustomerService: BanglaQrCustomerService,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService,
    private commonService: CommonService,
    private alertService: AlertService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  ngOnInit(): void {
    /* this.getDropDowns();*/
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  onFieldChange(event: string, field: keyof BanglaQrCustomerTransactionFilter) {
    (this.queryModel as Partial<BanglaQrCustomerTransactionFilter>)[field] =
      event.trim();

    if (!(this.queryModel[field] as string)) {
      (this.queryModel as Partial<BanglaQrCustomerTransactionFilter>)[field] =
        null;
    }
  }

  /*  private getDropDowns() {
    forkJoin({
      categories: this.chargeService.getCategoryCodeDropDown().pipe(catchError(error => of(error))),
      // features: this.chargeService.getFeatureCodeDropDown().pipe(catchError(error => of(error))),
    }).subscribe((res: any) => {
      console.log(res);
      this.transactionCategories = [{ transactionCategoryName: 'All', transactionCategoryCode: null }, ...res.categories.data]
      // this.transactionFeatures = [...res.features.data];
    })
  }*/

  getTransactionHistory() {
    this.queryModel.pocketRole = 1;
    this.banglaQrCustomerService.getTransactionList(this.queryModel).subscribe({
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

  show(content: string, trxRef: string) {
    const dynamicDetailsArray = JSON.parse(content);
    const grandTotalIndex = dynamicDetailsArray.findIndex(
      (item: any) => item.level === 'Grand Total Amount'
    );

    if (grandTotalIndex !== -1) {
      const grandTotalItem = dynamicDetailsArray[grandTotalIndex];
      if (
        grandTotalItem.value &&
        typeof grandTotalItem.value === 'string' &&
        grandTotalItem.value.includes('E')
      ) {
        grandTotalItem.value = parseFloat(grandTotalItem.value).toString();
      }
    }

    this.ref = this.dialogService.open(DynamicDetailsPopupComponent, {
      data: {
        trxRef,
        content: dynamicDetailsArray,
      },
      header: 'Dynamic Details - ' + trxRef,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getTransactionHistory();
  }

  onFilter() {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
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
      this.queryModel.transactionRefNo ||
      (this.queryModel.fromDate && this.queryModel.toDate) ||
      this.queryModel.retrievalReferenceNumber ||
      this.queryModel.acquirerAccount ||
      this.queryModel.acquirerAccountName ||
      this.queryModel.transactionAmount ||
      this.queryModel.issuerAccount ||
      this.queryModel.issuerAccountName ||
      this.queryModel.transactionStatus
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getTransactionHistory();
    }
  }

  onReset() {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new BanglaQrCustomerTransactionFilter(0, 10);
    this.getTransactionHistory();
    this.transactionFeatures = [];
  }

  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    this.banglaQrCustomerService.exportTransactionHistory(model).subscribe({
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
      'Bangla QR Customer Transaction History Report' + '.xlsx',
      { type: 'application/vnd.ms.excel' }
    );
    saveAs(file);
  }
  getTransactionStatusLabel(status: number): string {
    const item = this.dropdownItems.find((item) => item.value === status);
    return item ? item.label : 'Unknown Status';
  }
}
