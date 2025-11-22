import {Component, OnInit} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {TransactionFeatureService} from "../../transaction/transaction-feature/transaction-feature.service";
import {CommonService} from "../../../shared/services/common.service";
import {AlertService} from "../../../shared/services/alert.service";
import {
  DynamicDetailsPopupComponent
} from "../../transaction/transaction-monitor/transaction-details-popup/transaction-details-popup.component";
import { TableLazyLoadEvent } from 'primeng/table';
import saveAs from "file-saver";
import {TelcoReport, TelcoReportFilter} from "../ussd-telco.moodel";
import {UssdTelcoService} from "../ussd-telco.service";


@Component({
    selector: 'app-telco-report',
    templateUrl: './telco-report.component.html',
    styleUrls: ['./telco-report.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class TelcoReportComponent{
  ref: DynamicDialogRef | undefined;
  queryModel: TelcoReportFilter = new TelcoReportFilter();
  totalSize: number = 0;
  telcoReport: TelcoReport[] = [];
  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];

  transactionFeatures: any[] | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  operatorList = [
    {id: 1, key: 'Robi & Airtel', value: 'robi'},
    {id: 3, key: 'Banglalink', value: 'banglalink'},
    {id: 4, key: 'Grameenphone', value: 'grameenphone'},
    {id: 5, key: 'Teletalk', value: 'teletalk'}
  ];
  selectedOperator: any;


  constructor(
    protected transactionFeatureService: TransactionFeatureService,
    private commonService: CommonService,
    private alertService: AlertService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef,
    private ussdTelcoService: UssdTelcoService
  ) { }
  getTransactionHistory() {
    this.queryModel.operator = this.selectedOperator === null ? undefined : this.selectedOperator;
    console.log("query Model",this.queryModel);
    this.ussdTelcoService.getTelcoReport(this.queryModel).subscribe({
      next: (res: any) => {
        console.log("res",res);
        if (res) {
          console.log("res telco report",res);
          //this.totalSize = res.data.totalItems;
          console.log("this.telcoReport = [res]",res)
          this.telcoReport = res;
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

    show(content: string, trxRef: string) {
    const dynamicDetailsArray = JSON.parse(content);
    const grandTotalIndex = dynamicDetailsArray.findIndex((item:any) => item.level === "Grand Total Amount");

    if (grandTotalIndex !== -1) {
      const grandTotalItem = dynamicDetailsArray[grandTotalIndex];
      if (grandTotalItem.value && typeof grandTotalItem.value === 'string' && grandTotalItem.value.includes('E')) {
        grandTotalItem.value = parseFloat(grandTotalItem.value).toString();
      }
    }

    this.ref = this.dialogService.open(DynamicDetailsPopupComponent, {
      data: {
        trxRef,
        content : dynamicDetailsArray,
      },
      header: 'Dynamic Details - ' + trxRef,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });

  }

  loadData(event: TableLazyLoadEvent) {
    this.getTransactionHistory();
  }


  onFilter() {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel?.fromDate ? this.commonService.getUTCDate(this.queryModel.fromDate).toISOString().split('T')[0] : null;
      this.queryModel.toDate = this.queryModel?.toDate ? this.commonService.getUTCDate(this.queryModel.toDate).toISOString().split('T')[0] : null;
    }

    if (this.queryModel.operator || (this.queryModel.fromDate && this.queryModel.toDate)) {
      this.getTransactionHistory();
    }
  }

  onReset() {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new TelcoReportFilter();
    this.getTransactionHistory();
  }

  onExport() {
    const model = this.queryModel;

    this.ussdTelcoService.exportTelcoReport(model).subscribe({
      next: (res: any) => {
        console.log(res);
        this.downloadFile(res)
      },
      error: (err: any) => {
        console.log(err);

      }
    })
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], "Ussd Telco Report" + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }
}
