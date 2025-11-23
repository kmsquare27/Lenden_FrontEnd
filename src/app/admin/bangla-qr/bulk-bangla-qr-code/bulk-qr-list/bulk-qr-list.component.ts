import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import saveAs from 'file-saver';
import JSZip from 'jszip';
import { Subject, takeUntil } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';

import { BulkUploadResponse, QrData } from '../../../merchant/merchant.model';
import { BulkBanglaQrCodeService } from '../bulk-bangla-qr-code.service';

@Component({
  selector: 'app-bulk-qr-list',
  templateUrl: './bulk-qr-list.component.html',
  styleUrls: ['./bulk-qr-list.component.scss'],
  standalone: false,
})
export class BulkQrListComponent implements OnDestroy {
  qrDataList: QrData[] = [];
  qrForm!: FormGroup;
  loading = false;

  private $unsubscribe = new Subject<void>();

  constructor(
    private merchantService: BulkBanglaQrCodeService,
    private alertService: AlertService,
    private fb: FormBuilder
  ) {
    this.createForm();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  trackByIndex(index: number): number {
    return index;
  }

  private createForm(): void {
    this.qrForm = this.fb.group({
      merchantNumber: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]{11}$'), // Exactly 11 digits
        ],
      ],
      amount: [null],
    });
  }

  private initializeTableConfig(): void {
    // Table config not needed for this simple table
    // Using p-table directly in template
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.qrForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  exportBulkBanglaQRCode(): void {
    this.loading = true;
    this.merchantService
      .exportBulkBanglaQRCode()
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          this.downloadFile(res);
          if (res.body?.responseCode && res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Error downloading template',
            err.error?.responseCode
          );
        },
      });
  }

  downloadFile(res: any): void {
    const fileName = 'Merchant-Bulk-Bangla-QR-Code';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  onBulkUpload(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      this.alertService.showWarningMessage('Please upload only Excel files (.xlsx or .xls)', 'ERROR');
      return;
    }

    // Create FormData object and append the file
    const formData = new FormData();
    formData.append('file', file);

    // Call the API with the FormData object
    this.loading = true;
    this.merchantService
      .bulkUpload(formData)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: async (response: BulkUploadResponse) => {
          this.loading = false;
          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.qrDataList = response.data || [];
            // Clear the file input
            event.target.value = '';
            this.alertService.showSuccessMessage(
              response.responseMessage || 'QR codes generated successfully',
              response.responseCode
            );
          } else {
            this.alertService.showCommonAlertMessage(response.responseMessage, response.responseCode);
          }
        },
        error: (error) => {
          this.loading = false;
          this.alertService.showCommonAlertMessage(
            error.error?.responseMessage || 'An error occurred while processing the file.',
            error.error?.responseCode || 'ERROR'
          );
        },
      });
  }

  downloadQRCode(qrData: QrData): void {
    if (!qrData?.qrImageBase64) {
      return;
    }

    const base64Data = qrData.qrImageBase64.replace(/^data:image\/png;base64,/, '');
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });

    // Trigger download
    saveAs(blob, `qr_code_${qrData.wallet || 'unknown'}.png`);
  }

  async downloadBulkQRCode(): Promise<void> {
    const validQrDataList = this.qrDataList.filter((qrData) => qrData?.qrImageBase64);

    if (validQrDataList.length === 0) {
      this.alertService.showWarningMessage('No valid QR codes available to download.', 'WARNING');
      return;
    }

    const zip = new JSZip();

    // Add each valid QR code image to the ZIP file
    validQrDataList.forEach((qrData: QrData, index: number) => {
      const base64Data = qrData.qrImageBase64!.replace(/^data:image\/png;base64,/, '');

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });

      zip.file(`qr_code_${qrData.wallet}_${index + 1}.png`, blob);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'qr_codes.zip');
  }

  onSingleQRSubmit(): void {
    if (this.qrForm.valid) {
      const formData = this.qrForm.value;
      this.loading = true;
      this.merchantService
        .singleQRCode(formData)
        .pipe(takeUntil(this.$unsubscribe))
        .subscribe({
          next: (res: any) => {
            this.loading = false;
            if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
              return;
            }

            const downloadPromises: Promise<void>[] = [];

            // Download qrImage if available
            if (res.data?.qrImage) {
              const base64Data = res.data.qrImage.replace(/^data:image\/png;base64,/, '');
              downloadPromises.push(
                this.downloadBase64ImageAsync(base64Data, `qr_photocard_${formData.merchantNumber}.png`)
              );
            }

            // Download qrImageBase64 if available
            if (res.data?.qrImageBase64) {
              const base64Data = res.data.qrImageBase64.replace(/^data:image\/png;base64,/, '');
              downloadPromises.push(
                this.downloadBase64ImageAsync(base64Data, `qr_image_${formData.merchantNumber}.png`)
              );
            }

            // Reset form after all downloads are complete
            Promise.all(downloadPromises).then(() => {
              this.resetForm();
              this.alertService.showSuccessMessage(
                res.responseMessage || 'QR code generated successfully',
                res.responseCode
              );
            });
          },
          error: (err: any) => {
            this.loading = false;
            this.alertService.showCommonAlertMessage(
              err.error?.responseMessage || 'Error generating QR code',
              err.error?.responseCode || 'ERROR'
            );
          },
        });
    } else {
      // Mark all fields as touched to trigger validation display
      Object.keys(this.qrForm.controls).forEach((key) => {
        const control = this.qrForm.get(key);
        control?.markAsTouched();
      });
    }
  }

  private downloadBase64ImageAsync(base64Data: string, fileName: string): Promise<void> {
    return new Promise((resolve) => {
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });
      saveAs(blob, fileName);
      setTimeout(resolve, 100);
    });
  }

  resetForm(): void {
    this.qrForm.reset();
  }

  async downloadPaymentCards(): Promise<void> {
    const validQrDataList = this.qrDataList.filter((qrData) => qrData?.qrImage);

    if (validQrDataList.length === 0) {
      this.alertService.showWarningMessage('No valid QR codes available to download.', 'WARNING');
      return;
    }

    const zip = new JSZip();

    // Add each valid QR code image to the ZIP file
    validQrDataList.forEach((qrData: QrData, index: number) => {
      const base64Data = qrData.qrImage.replace(/^data:image\/png;base64,/, '');
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });

      zip.file(`qr_photocard_${qrData.wallet}_${index + 1}.png`, blob);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'qr_photocard.zip');
  }

  downloadPaymentCard(qrData: QrData): void {
    if (!qrData?.qrImage) {
      return;
    }
    const base64Data = qrData.qrImage.replace(/^data:image\/png;base64,/, '');
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });

    // Trigger download
    saveAs(blob, `qr_photocard_${qrData.wallet || 'unknown'}.png`);
  }
}
