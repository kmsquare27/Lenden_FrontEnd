import { Component, OnInit } from '@angular/core';
import { ITransactionDashboardItem } from '../transaction-monitor.models';
import { ITransactionDashboardFilter, TransactionService } from '../transaction.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-transaction-monitor-dashboard',
    templateUrl: './transaction-monitor-dashboard.component.html',
    styleUrls: ['./transaction-monitor-dashboard.component.scss'],
    standalone: false
})
export class TransactionMonitorDashboardComponent implements OnInit{
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  queryModel: ITransactionDashboardFilter = new ITransactionDashboardFilter();
  dasboardData:ITransactionDashboardItem[] = [];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(private transactionService:TransactionService) {}

  ngOnInit(): void {
    this.getDashBoardData();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  getDashBoardData() {
    this.transactionService.dashboard(this.queryModel).subscribe({
      next: (res:any) => {
        console.log(res);
        
        this.dasboardData = res.data;
        console.log(this.dasboardData);
        
      },
      error: (err:any) => {
        
      }
    })
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }


    if (
      this.queryModel.fromDate &&
      this.queryModel.toDate
    ) {
      this.getDashBoardData();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new ITransactionDashboardFilter();
    this.getDashBoardData();
    op.hide();
  }

}
