import { Component } from '@angular/core';
import * as saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantService } from '../../merchant.service';
import { BulkUploadResponse, QrData } from '../../merchant.model';
import JSZip from 'jszip';
@Component({
  selector: 'app-bulk-qr-list',
  templateUrl: './bulk-qr-list.component.html',
  styleUrls: ['./bulk-qr-list.component.scss'],
})
export class BulkQrListComponent {
  qrDataList: QrData[] = [];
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

  onBulkUpload(event: any): void {
    const file = event.target.files[0]; // Get the selected file
    if (!file) return; // If no file is selected, return

    // Validate file type
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      this.alertService.showWarningMessage(
        'Please upload only Excel files (.xlsx or .xls)',
        'ERROR'
      );
      return;
    }

    // Create FormData object and append the file
    const formData = new FormData();
    formData.append('file', file);

    // Call the API with the FormData object
    this.merchantService.bulkUpload(formData).subscribe({
      next: async (response: BulkUploadResponse) => {
        console.log('Response:', response);
        if (response.responseCode === 'S100000') {
          this.qrDataList = response.data; // Store the data for the table

          // Clear the file input
          event.target.value = '';
        } else {
          console.error('Error:', response.responseMessage);
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
        }
      },
      error: (error) => {
        console.error('Error:', error);
        this.alertService.showCommonAlertMessage(
          'An error occurred while processing the file.',
          'ERROR'
        );
      },
    });
  }

  downloadQRCode(qrData: QrData): void {
    const base64Data = qrData.qrImage.replace(/^data:image\/png;base64,/, ''); // Remove prefix
    const byteCharacters = atob(base64Data); // Decode base64
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });

    // Trigger download
    saveAs(blob, `qr_code_${qrData.wallet}.png`);
  }

  // Function to download all QR codes as a ZIP file
  async downloadBulkQRCode(): Promise<void> {
    if (this.qrDataList.length === 0) {
      this.alertService.showWarningMessage(
        'No QR codes available to download.',
        'WARNING'
      );
      return;
    }

    const zip = new JSZip(); // Create a new JSZip instance

    // Add each QR code image to the ZIP file
    this.qrDataList.forEach((qrData: QrData, index: number) => {
      const base64Data = qrData.qrImage.replace(/^data:image\/png;base64,/, ''); // Remove prefix
      const byteCharacters = atob(base64Data); // Decode base64
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });

      // Add the Blob to the ZIP file
      zip.file(`qr_code_${qrData.wallet}_${index + 1}.png`, blob);
    });

    // Generate the ZIP file and trigger download
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'qr_codes.zip'); // Download the ZIP file
  }
}
