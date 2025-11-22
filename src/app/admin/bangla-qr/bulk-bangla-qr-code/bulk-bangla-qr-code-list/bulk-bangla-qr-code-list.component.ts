import { Component } from '@angular/core';
import { BankFilter } from '../../../bank-management/bank-management.models';
import { BankManagementService } from '../../../bank-management/bank-management.service';
import { CommonService } from '../../../../shared/services/common.service';
import { AlertService } from '../../../../shared/services/alert.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-bulk-bangla-qr-code-list',
    templateUrl: './bulk-bangla-qr-code-list.component.html',
    styleUrls: ['./bulk-bangla-qr-code-list.component.scss'],
    standalone: false
})
export class BulkBanglaQrCodeListComponent {
  queryModel: BankFilter = new BankFilter(0, 10);
  totalSize: number = 0;
  bankList: any[] = [];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    private bankService: BankManagementService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {}

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  fetchBankList() {
    this.bankService.getBankList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.data === null) {
          this.bankList = [];
        } else {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;

          this.bankList = [...res.data.data];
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
    this.fetchBankList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel.instituteCode ||
      this.queryModel.instituteName ||
      this.queryModel.operationType ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchBankList();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new BankFilter(0, 10);
    this.fetchBankList();
  }
}
