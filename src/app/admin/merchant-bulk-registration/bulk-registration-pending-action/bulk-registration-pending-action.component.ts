import { Component} from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantBulkRegistrationService } from '../merchant-bulk-registration.service';
import { IMerchantBatchInfo } from '../merchant-bulk-registration.models';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TableLazyLoadEvent } from 'primeng/table';
@Component({
    selector: 'app-bulk-registration-pending-action',
    templateUrl: './bulk-registration-pending-action.component.html',
    styleUrls: ['./bulk-registration-pending-action.component.scss'],
    standalone: false
})
export class BulkRegistrationPendingActionComponent {
  queryModel: IMerchantBatchInfo = new IMerchantBatchInfo(0, 10);
  totalSize: number = 100;
  merchantList: any[] = [];
  fileName: any = '';
  hasData: any = false;
  
  status = [
    { value: 1, name: 'INITIATE' },
    { value: 2, name: 'PENDING' },
    { value: 3, name: 'MAKER APPROVED' },
    { value: 4, name: 'MAKER CANCELLED' },
    { value: 5, name: 'CHECKER APPROVED' },
    { value: 6, name: 'CHECKER REJECT' },
  ];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  constructor(private merchantService: MerchantBulkRegistrationService, private router: Router, private alertService: AlertService, private commonService: CommonService) { }

  ngOnInit(): void {
    this.fetchMerchantList();
  }

  protected fetchMerchantList() {
    this.merchantService.getCheckerViewMerchantBatchFileDetails(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.merchantList = [...res.data.data];
        if(this.merchantList.length > 0 && !this.hasData) this.hasData = true;
      
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {...this.commonService.getPaginationQuery(event, this.queryModel)};
    this.fetchMerchantList();
  }

  protected onFilter(op: any, event: any) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if((this.queryModel.fromDate && this.queryModel.toDate) || (!this.queryModel.fromDate && !this.queryModel.toDate)){
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchMerchantList();
      op.toggle(event);
    }
  }

  protected onReset(op: any, event: any) {
    this.queryModel = new IMerchantBatchInfo(0, 10);
    op.toggle(event);
    this.fetchMerchantList()
  }
}
