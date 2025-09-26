import { Component, NgZone } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ILinkedBankFilter } from '../bank-management.models';
import { BankManagementService } from '../bank-management.service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-linked-bank-list',
    templateUrl: './linked-bank-list.component.html',
    styleUrls: ['./linked-bank-list.component.scss'],
    standalone: false
})
export class LinkedBankListComponent {
  queryModel: ILinkedBankFilter = new ILinkedBankFilter(0, 10);
  totalSize: number = 0;
  userLinkedBankList: any[] = [];
  userType = 1;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  statusList = [
    { id: true, name: 'Active' },
    { id: false, name: 'Inactive' },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private bankService: BankManagementService,
    private ngZone: NgZone
  ) {}

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  fetchLinkedBankList() {
    this.bankService.getLinkedBankList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;

        this.userLinkedBankList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  ngOnInit(): void {
    this.activatedRoute.params.subscribe({
      next: (params: any) => {
        this.queryModel = new ILinkedBankFilter(0, 10);
        this.userType = params['type'];
        this.queryModel.userType = this.userType;
        this.fetchLinkedBankList();
      },
      error: (err) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.fetchLinkedBankList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : '';
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : '';
    }
    let status;
    if (this.queryModel.isActive === true || this.queryModel.isActive === false)
      status = true;
    if (
      this.queryModel.userIdentity ||
      this.queryModel.bankAccountNumber ||
      this.queryModel.instituteName ||
      status ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchLinkedBankList();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    // this.maxFromDate = new Date();
    // this.maxToDate = new Date();
    // this.queryModel = new ILinkedBankFilter(0, 10);
    // this.fetchLinkedBankList();
    // op.toggle(event);
    window.location.reload();
  }

  exportReport() {
    const model = this.queryModel;
    model.pageNumber = this.queryModel.pageNumber - 1;
    model.pageSize = 10;
    this.bankService.exportLinkedBankList(model).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        if (res.body.responseCode !== 'S100000') {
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
  }

  downloadFile(res: any) {
    const userType = this.userType == 2 ? 'Merchant' : 'Customer';
    const fileName = userType + '-Linked-Bank-List';
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', {
      type: 'application/pdf',
    });
    // saveAs(file);
    this.ngZone.run(() => {
      const link = document.createElement('a');
      // create a blobURI pointing to our Blob
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      // some browser needs the anchor to be in the doc
      document.body.append(link);
      link.click();
      link.remove();
      // in case the Blob uses a lot of memory
      setTimeout(() => URL.revokeObjectURL(link.href), 70000);
    });
  }
}
