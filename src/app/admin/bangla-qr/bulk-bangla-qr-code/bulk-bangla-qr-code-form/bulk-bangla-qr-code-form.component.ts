import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertService } from '../../../../shared/services/alert.service';
import { Workbook } from 'exceljs';
import { BulkBanglaQrCodeService } from '../bulk-bangla-qr-code.service';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';

@Component({
    selector: 'app-bulk-bangla-qr-code-form',
    templateUrl: './bulk-bangla-qr-code-form.component.html',
    styleUrls: ['./bulk-bangla-qr-code-form.component.scss'],
    standalone: false
})
export class BulkBanglaQrCodeFormComponent {
  addBulkQRForm: FormGroup | null = null;
  remarksDetails: any;
  displayData: any;

  constructor(
    private bulkBanglaQrCodeService: BulkBanglaQrCodeService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.initiateForm();
  }

  initiateForm() {
    this.addBulkQRForm = new FormGroup({
      file: new FormControl(null, [Validators.required]),
      fileSource: new FormControl(null, [Validators.required]),
    });
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.addBulkQRForm?.patchValue({
        file: file,
      });
    }
  }

  async CreateBulkQRCode() {
    if (this.addBulkQRForm?.valid) {
      const file = this.addBulkQRForm?.value.file;
      const reader = new FileReader();
      reader.onload = async (e: any) => {
        const buffer = e.target.result;
        const workbook = new Workbook();
        await workbook.xlsx.load(buffer);
        const worksheet = workbook.worksheets[0];
        
        const jsonData: any[] = [];
        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber > 1) { // Skip header row
            const rowData: any = {};
            row.eachCell((cell, colNumber) => {
              const headerCell = worksheet.getRow(1).getCell(colNumber);
              const headerValue = headerCell.value;
              let key: string;
              
              if (typeof headerValue === 'string' || typeof headerValue === 'number') {
                key = String(headerValue);
              } else {
                key = `col${colNumber}`;
              }
              
              rowData[key] = cell.value;
            });
            jsonData.push(rowData);
          }
        });
        
        const dataList = this.processData(jsonData);
        this.createQr(dataList);
      };
      reader.readAsArrayBuffer(file);
    }
  }

  processData(jsonData: any[]): any[] {
    const dataList: any[] = [];
    for (const item of jsonData) {
      const processedItem = {
        merchantNumber: item['Merchant_Number'],
      };
      dataList.push(processedItem);
    }
    return dataList;
  }

  createQr(dataList: any[]) {
    const displayData = JSON.stringify(dataList);
    this.remarksDetails = 'New Bulk Bangla QR code creation has been requested';
    this.bulkBanglaQrCodeService
      .createQr(dataList, displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage();
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
          this.router.navigate(['/admin/bulk-bangla-qr-code']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }
}
