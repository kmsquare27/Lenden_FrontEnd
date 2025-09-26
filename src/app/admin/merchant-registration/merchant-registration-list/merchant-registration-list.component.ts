import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { LazyLoadEvent } from 'primeng/api/lazyloadevent';
import { OverlayPanel } from 'primeng/overlaypanel';
import { MerchantRegistrationService } from '../merchant-registration.service';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { MerchantRegistrationFilter } from '../merchant-registration.model';
import { catchError, forkJoin, of } from 'rxjs';
import { TableLazyLoadEvent } from 'primeng/table';
// import {CbsReportService} from "../../cbs-report/cbs-report.serice";

@Component({
    selector: 'app-merchant-registration-list',
    templateUrl: './merchant-registration-list.component.html',
    styleUrls: ['./merchant-registration-list.component.scss'],
    standalone: false
})
export class MerchantRegistrationListComponent {
  queryModel: MerchantRegistrationFilter = new MerchantRegistrationFilter(
    0,
    10
  );

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private MerchantRegistrationService: MerchantRegistrationService
  ) {}

  totalSize: any;
  merchantRegistrationList: any;

  ngOnInit(): void {
    this.getMerchantRegistrationList();
  }

  protected getMerchantRegistrationList() {
    this.MerchantRegistrationService.getMerchantRegistrationList(
      this.queryModel
    ).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.merchantRegistrationList = [...res.data.data];
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getMerchantRegistrationList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.typeName) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getMerchantRegistrationList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new MerchantRegistrationFilter(0, 10);
    this.getMerchantRegistrationList();
    op.hide();
  }
}
