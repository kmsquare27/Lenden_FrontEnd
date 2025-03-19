import { Component } from '@angular/core';
import * as saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantService } from '../../merchant.service';
@Component({
  selector: 'app-bulk-qr-list',
  templateUrl: './bulk-qr-list.component.html',
  styleUrls: ['./bulk-qr-list.component.scss'],
})
export class BulkQrListComponent {
  constructor(
    private merchantService: MerchantService,
    private alertService: AlertService
  ) {}

  exportBulkBanglaQRCode() {
    this.merchantService.exportBulkBanglaQRCode().subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  downloadFile(res: any) {
    const fileName = 'Merchant-Bulk-Bangla-QR-Code';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
