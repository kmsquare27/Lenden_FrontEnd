import { Component } from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Router} from "@angular/router";
import {AlertService} from "../../../../shared/services/alert.service";
import * as XLSX from 'xlsx';
import {BulkBanglaQrCodeService} from "../bulk-bangla-qr-code.service";
import {ResponseCodeEnum} from "../../../../shared/Entity/response.enum";

@Component({
  selector: 'app-bulk-bangla-qr-code-form',
  templateUrl: './bulk-bangla-qr-code-form.component.html',
  styleUrls: ['./bulk-bangla-qr-code-form.component.scss']
})
export class BulkBanglaQrCodeFormComponent {
  addBulkQRForm: FormGroup | null = null;
  remarksDetails: any;
  displayData : any;

  constructor(private bulkBanglaQrCodeService: BulkBanglaQrCodeService, private router: Router, private alertService: AlertService) { }

  ngOnInit(): void {
    this.initiateForm();
  }

  initiateForm() {
    this.addBulkQRForm = new FormGroup({
      file: new FormControl(null, [Validators.required]),
      fileSource: new FormControl(null, [Validators.required])
    })
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.addBulkQRForm?.patchValue({
        file: file
      });
    }
  }

  CreateBulkQRCode() {
    if (this.addBulkQRForm?.valid) {
      const file = this.addBulkQRForm?.value.file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        console.log("jsonData:",jsonData);
        const dataList = this.processData(jsonData);
        this.createQr(dataList);
      };
      reader.readAsArrayBuffer(file);
    }
  }

  processData(jsonData: any[]): any[] {
    const dataList: any[] = [];
    for (const item of jsonData) {
      console.log("inside processData: ",jsonData);
      const processedItem = {
         'merchantNumber': item['Merchant_Number'],
      };
      dataList.push(processedItem);
      console.log("inside process data processedItem: ",processedItem);
      console.log("inside process data DataList: ",dataList);
    }
    return dataList;
  }

  createQr(dataList: any[]) {
    console.log("inside create qr datalist :",dataList);
    const displayData = JSON.stringify(dataList);
    this.remarksDetails = "New Bulk Bangla QR code creation has been requested";
    this.bulkBanglaQrCodeService.createQr(dataList,displayData, this.remarksDetails).subscribe({
      next: (res: any) => {
        console.log(res);
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage();
        }
        else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
        this.router.navigate(['/admin/bulk-bangla-qr-code']);
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    });
  }
}
