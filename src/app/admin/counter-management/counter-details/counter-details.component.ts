import { Component } from '@angular/core';
import { QueryModel } from '../../../shared/common/query.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICounterFilter } from '../counter-management.model';
import { CounterService } from '../counter-management.service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';


@Component({
    selector: 'app-counter-details',
    templateUrl: './counter-details.component.html',
    styleUrls: ['./counter-details.component.scss'],
    standalone: false
})
export class CounterDetailsComponent {
  details:any;
  base64Image: string = '';
  qrUrl: string = '';


  status = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Inactive' },
    // { value: 3, name: 'Delete' }
  ];
  accountStatus = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Closed' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic Merchant User' },
    { value: 8, name: 'Unauthorized Merchant User' },
    { value: 9, name: 'Merchant User Pin Not Set' },
    { value: 10, name: 'Unauthorized Merchant User Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'Password Need To Reset' },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private counterService: CounterService,
  ) { }

  ngOnInit(): void {
    const userName = this.activatedRoute?.snapshot?.params['userName'];

    this.fetchCounterDetails(userName);
  }

  getStatus(value: any) {
    return this.status.find(el => el.value === value)?.name;
  }
  getAccountStatus(value: any) {
    return this.accountStatus.find(el => el.value === value)?.name;
  }

  fetchCounterDetails(userName:any) {
    this.counterService.detailsByUsername(userName).subscribe({
      next: (res: any) => {
        this.details = res.data;
        console.log(this.details);
        this.base64Image = 'data:image/png;base64,' + res.data.qr;        
        this.qrUrl = res.data.qrURL;
        
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  downloadQR() {
    const link = document.createElement('a');
    link.href = this.base64Image;
    link.download = 'qr_code.png';
    link.click();
  }
  
  copyQrUrl() {
    if (!this.qrUrl || this.qrUrl.trim() === '') {
      this.alertService.showErrorMessage('QR URL is not available.', 'Error');
      return;
    }
  
    const el = document.createElement('textarea');
    el.value = this.qrUrl;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  
    this.alertService.showSuccessMessage('QR URL copied to clipboard!', 'Success');
  }
  
}
