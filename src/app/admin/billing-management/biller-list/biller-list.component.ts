import { Component } from '@angular/core';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';
import { BillerFilter, IBiller } from '../biller-management.model';
import { BillingManagementService } from '../billing-management.service';

@Component({
    selector: 'app-biller-list',
    templateUrl: './biller-list.component.html',
    styleUrls: ['./biller-list.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class BillerListComponent {
  queryModel: BillerFilter = new BillerFilter(0, 10);
  totalSize: number = 0;
  billerList: IBiller[] = [];
  isLoading: boolean = false;

  constructor(private billerService: BillingManagementService, private confirmationService: ConfirmationService, private commonService: CommonService) { }

  ngOnInit(): void {
  }

  getBillerList() {
    this.billerService.getBillerList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.billerList = [...res.data.data]
      },
      error: (err: any) => {
        console.log(err);
      }
    })
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getBillerList();
  }

  onFilter(op:OverlayPanel, event:any) {
    if (this.queryModel?.featureCode || this.queryModel?.categoryCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getBillerList();
    }
    op.toggle(event);
  }

  onReset (op:OverlayPanel, event:any) {
    op.toggle(event);
    this.queryModel = new BillerFilter(0, 10);
    this.getBillerList();
  }
}
