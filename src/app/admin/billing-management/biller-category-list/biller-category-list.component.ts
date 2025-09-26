import { Component, OnInit } from '@angular/core';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  BillerCategoryFilter,
  IBillerCategory,
} from '../biller-management.model';
import { BillingManagementService } from '../billing-management.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-biller-category-list',
    templateUrl: './biller-category-list.component.html',
    styleUrls: ['./biller-category-list.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class BillerCategoryListComponent implements OnInit {
  queryModel: BillerCategoryFilter = new BillerCategoryFilter(0, 10);
  totalSize: number = 0;
  billerCategoryList: IBillerCategory[] = [];
  isLoading: boolean = false;

  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' },
  ];

  constructor(
    private billerService: BillingManagementService,
    private confirmationService: ConfirmationService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    // this.getBillerCategoryList()
  }

  getBillerCategoryList() {
    this.billerService.getBillerCategoryList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.billerCategoryList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getBillerCategoryList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel?.categoryCode ||
      this.queryModel.parentCategoryName ||
      this.queryModel?.status === true ||
      this.queryModel?.status === false
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getBillerCategoryList();
    }
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new BillerCategoryFilter(0, 10);
    this.getBillerCategoryList();
  }
}
