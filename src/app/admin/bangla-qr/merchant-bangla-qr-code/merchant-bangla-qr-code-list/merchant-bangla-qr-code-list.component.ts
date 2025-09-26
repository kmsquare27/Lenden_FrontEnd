import { Component, OnInit } from '@angular/core';
import { ICustomerGroupFilter } from '../../../customer-group/customer-group.model';
import { ITEMS_PER_PAGE } from '../../../../config/pagination.constants';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from '../../../../shared/services/alert.service';
import { CommonService } from '../../../../shared/services/common.service';
import { CustomerGroupService } from '../../../customer-group/customer-group.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { BanglaQrMerchantService } from '../../bangla-qr-merchant/bangla-qr-merchant.service';
import { IBanglaQrMerchantTransaction } from '../../bangla-qr-merchant/bangla-qr-merchant.model';
import { IBanglaQrCodeList } from '../merchant-bangla-qr-code.model';
import { MerchantBanglaQrCodeService } from '../merchant-bangla-qr-code.service';
import saveAs from 'file-saver';
/*import {jsPDF} from 'jspdf';*/

@Component({
    selector: 'app-merchant-bangla-qr-code-list',
    templateUrl: './merchant-bangla-qr-code-list.component.html',
    styleUrls: ['./merchant-bangla-qr-code-list.component.scss'],
    standalone: false
})
export class MerchantBanglaQrCodeListComponent implements OnInit {
  queryModel: IBanglaQrCodeList = new IBanglaQrCodeList(0, 10);
  isLoading = false;
  transactionList: IBanglaQrMerchantTransaction[] = [];
  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private merchantBanglaQrCodeService: MerchantBanglaQrCodeService
  ) {}

  ngOnInit() {}

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getBanglaQRList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.merchantNumber || this.queryModel.accountType) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getBanglaQRList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ICustomerGroupFilter(0, 10);
    this.getBanglaQRList();
    op.hide();
  }

  getBanglaQRList() {
    this.merchantBanglaQrCodeService
      .getBanglaQRList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            // this.transactionList = res.data;
            this.transactionList = [...res.data.data];
          } else {
            this.alertService.showAlertMessage(
              res.responseCode,
              res.responseMessage
            );
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  getBase64Image(base64String: string): string {
    return 'data:image/png;base64,' + base64String;
  }

  downloadImage(base64Data: string) {
    const link = document.createElement('a');
    link.href = 'data:image/png;base64,' + base64Data;
    link.download = 'image.png';
    link.click();
  }

  downloadBanglaQrPdf(userIdentity: string): void {
    this.merchantBanglaQrCodeService
      .downloadBanglaQrPdf(userIdentity)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res, userIdentity);
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }
  downloadFile(res: any, userIdentity: string) {
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], `${userIdentity}_Bangla_QR` + '.pdf', {
      type: 'application/pdf',
    });
    saveAs(file);
  }
}
