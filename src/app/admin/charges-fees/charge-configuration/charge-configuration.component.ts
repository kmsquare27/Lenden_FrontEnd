import { Component, OnInit } from '@angular/core';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ChargeFilter, ICharge } from 'src/app/admin/charges-fees/charge.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { ChargeService } from '../charge.service';

@Component({
    selector: 'app-charge-configuration',
    templateUrl: './charge-configuration.component.html',
    styleUrls: ['./charge-configuration.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class ChargeConfigurationComponent implements OnInit {

  queryModel: ChargeFilter = new ChargeFilter(0, 10);
  chargeList: ICharge[] = [];
  totalSize: number = 0;

  constructor(private chargeService: ChargeService, private confirmationService: ConfirmationService, private commonService: CommonService) { }

  ngOnInit(): void {
  }

  getChargeList() {
    this.chargeService.getChargeList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.chargeList = [...res.data.data];
      },
      error: (err: any) => {

      }
    })
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getChargeList();
  }

  onFilter(op:OverlayPanel, event:any) {
    if (this.queryModel.transactionCategoryCode || this.queryModel.transactionFeatureCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getChargeList();
    }
    op.toggle(event);
  }

  onReset (op:OverlayPanel, event:any) {
    op.toggle(event);
    this.queryModel = new ChargeFilter(0, 10);
    this.getChargeList();
  }

}
