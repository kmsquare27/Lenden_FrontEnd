import { Component } from '@angular/core';
import { CampaignFilter, CampaignTransactionHistory } from '../campaign.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { CampaignService } from '../campaign.service';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { catchError, of } from 'rxjs';
import saveAs from 'file-saver';
import { DatePipe } from '@angular/common';


@Component({
    selector: 'app-campaign-transaction-history',
    templateUrl: './campaign-transaction-history.component.html',
    styleUrls: ['./campaign-transaction-history.component.scss'],
    standalone: false
})
export class CampaignTransactionHistoryComponent {
  transactionList!: CampaignTransactionHistory[];
  queryModel: CampaignFilter = new CampaignFilter(0, 10);
  totalSize = 0;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  categoryTypes: any;
  campaignAppliedTypes: any;
  ownerShipTypes = [
    { label: 'POCKET Owned', value: 1 },
    { label: 'Merchant Owned', value: 2 },
    { label: 'Partnership', value: 3 }
  ];
  statusList = [
    { label: 'Active', value: 1 },
    { label: 'Paused', value: 2 },
    { label: 'Ended', value: 3 },
    { label: 'Pending activation', value: 4 },
    { label: 'Rejected', value: 5 }
  ];

  constructor(
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private campaignService: CampaignService,
    private confirmationService: ConfirmationService,
    private datePipe: DatePipe
  ) { }

  ngOnInit() {
    this.getDropDowns();
    this.categoryTypes = [
      { name: 'Cashback', key: 1 },
      { name: 'Cash bonus', key: 2 }
    ];
  }

  protected getList() {
    this.campaignService.transactionHistory(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage - 1;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.transactionList = [...res.body.data.data];
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
          console.log(err);
        }
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {

    // if (this.queryModel.campaignCategory || this.queryModel.campaignAppliedCategory || this.queryModel.ownership) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    // }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new CampaignFilter(0, 10);
    this.getList();
    op.hide();
  }

  getDropDowns() {
    this.campaignService.getCategoryList().pipe(catchError(error => of(error)))
      .subscribe({
        next: (res: any) => {
          this.campaignAppliedTypes = res?.data
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
          this.router.navigateByUrl("/admin/campaign");
        }
      });
  }

  exportReport() {
    const model = this.queryModel;
    // model.pageNumber = 0;
    model.pageSize = -1;
    this.campaignService.transactionHistoryExport(model)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          // this.queryModel.pageSize = 10;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = 'Campaign-Transaction-History';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

  getCampaignAppliedLabel(Code: any) {
    return this.campaignAppliedTypes.find((item: any) => item.campaign_category_code === Code)?.campaign_category_name ?? "Unknown";
  }

  formatDate(timestamp: string) {
    // return timestamp ? new Date(timestamp).toISOString().substring(0, 10) : '';
    const parsedDate = new Date(timestamp);
    return this.datePipe.transform(parsedDate, 'dd/MM/yyyy h:mm a');
  }
}
