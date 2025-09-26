import { Component, OnInit } from '@angular/core';
import {
  ITransactionPurpose,
  TransactionFeatureType,
  TransactionPurposeFilter,
} from '../transaction-purpose.model';
import { TransactionPurposeService } from '../transaction-purpose.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { catchError, forkJoin, of } from 'rxjs';
import { Router } from '@angular/router';
import { ChargeService } from '../../charges-fees/charge.service';

@Component({
    selector: 'app-transaction-purpose-list',
    templateUrl: './transaction-purpose-list.component.html',
    styleUrls: ['./transaction-purpose-list.component.scss'],
    standalone: false
})
export class TransactionPurposeListComponent implements OnInit {
  queryModel: TransactionPurposeFilter = new TransactionPurposeFilter(0, 10);
  totalSize: number = 0;
  transactionPurposeList: ITransactionPurpose[] = [];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  statusList: any;
  fromDate: any;
  toDate: any;
  featureTypes!: TransactionFeatureType[];

  constructor(
    private transactionPurposeService: TransactionPurposeService,
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private chargeService: ChargeService
  ) // private datePipe: DatePipe,
  {}

  ngOnInit(): void {
    this.getDropDowns();
    this.statusList = [
      { label: 'Active', value: true },
      { label: 'Inactive', value: false },
    ];
  }

  // setMinMaxDate() {
  //   this.maxFromDate = new Date(this.queryModel.toDate);
  //   this.minToDate = new Date(this.queryModel.fromDate);
  //   this.minFromDate = new Date(this.queryModel.fromDate);
  // }

  transactionPurposefetchList() {
    this.transactionPurposeService
      .getTransactionPurposeList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.transactionPurposeList = [...res.data.data];
          this.queryModel.featureCode = null;
          this.queryModel.isActive = null;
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
    this.transactionPurposefetchList();
  }

  onFilter(op: OverlayPanel, event: any) {
    // this.queryModel.fromDate = new Date(this.fromDate);
    // this.queryModel.toDate = new Date(this.toDate);

    // this.queryModel.fromDate = this.datePipe.transform(this.fromDate, 'yyyy-MM-dd HH:mm:ss') || '';
    // this.queryModel.toDate = this.datePipe.transform(this.toDate, 'yyyy-MM-dd HH:mm:ss') || '';

    if (
      this.queryModel?.featureCode ||
      this.queryModel?.isActive ||
      this.queryModel?.isActive === false
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.transactionPurposefetchList();
      op.hide();
    }
  }

  onReset(op: OverlayPanel, event: any) {
    this.fromDate = null;
    this.toDate = null;
    this.queryModel = new TransactionPurposeFilter(0, 10);
    this.transactionPurposefetchList();
    op.hide();
  }

  getDropDowns() {
    forkJoin({
      featureTypeResponse: this.chargeService
        .getFeatureCodeDropDown()
        .pipe(catchError((error) => of(error))),
    }).subscribe({
      next: (res: any) => {
        this.featureTypes = [...res?.featureTypeResponse.data];
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(
          err.error.responseCode,
          err.error.responseMessage
        );
        this.router.navigateByUrl('/admin/transaction-purpose');
      },
    });
  }

  getTransactionFeatureLabel(Code: any) {
    return (
      this.featureTypes.find((item) => item.transactionFeatureCode === Code)
        ?.transactionFeatureName ?? 'Unknown'
    );
  }
}
