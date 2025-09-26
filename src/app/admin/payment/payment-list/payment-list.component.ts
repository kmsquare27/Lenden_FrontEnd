import { Component } from '@angular/core';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';
import { PaymentFilter, IPayment } from '../payment.model';
import { PaymentService } from '../payment-service';

@Component({
    selector: 'app-payment-list',
    templateUrl: './payment-list.component.html',
    styleUrls: ['./payment-list.component.scss'],
    standalone: false
})
export class PaymentListComponent {
  queryModel: PaymentFilter = new PaymentFilter(0, 10);
  totalSize: number = 0;
  billerList: IPayment[] = [];
  isLoading: boolean = false;

  constructor(private paymentService: PaymentService, private confirmationService: ConfirmationService, private commonService: CommonService) { }

  ngOnInit(): void {
  }

  getBillerList() {
    this.paymentService.getBillerList(this.queryModel).subscribe({
      next: (res: any) => {
        // console.log([...res.data]);
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.billerList = [...res.data.data];
        console.log(this.billerList);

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
    this.queryModel = new PaymentFilter(0, 10);
    this.getBillerList();
  }
}

