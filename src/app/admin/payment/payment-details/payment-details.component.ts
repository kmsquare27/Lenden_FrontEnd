import { Component } from '@angular/core';
import { QueryModel } from '../../../shared/common/query.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { PaymentFilter } from '../payment.model';
import { PaymentService } from '../payment-service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-payment-details',
    templateUrl: './payment-details.component.html',
    styleUrls: ['./payment-details.component.scss'],
    standalone: false
})
export class PaymentDetailsComponent {
  details:any;
  selectorFlag = [
    { value: 1, name: 'Percentage' },
    { value: 2, name: 'Flat' },
    { value: 3, name: 'Lower' },
    { value: 4, name: 'Higher' },
  ];
  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' }
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private paymentService: PaymentService,
  ) { }

  ngOnInit(): void {
    const billerCode = this.activatedRoute?.snapshot?.params['billerCode'];

    this.fetchCogDetails(billerCode);
  }


  getselectorFlag(value: any) {
    return this.selectorFlag.find(el => el.value === value)?.name;
  }
  getStatus(value: any) {
    return this.status.find(el => el.value === value)?.name;
  }

  fetchCogDetails(billerCode:any) {
    this.paymentService.getBillerDetails(billerCode).subscribe({
      next: (res: any) => {
        this.details = res.data;
        console.log(this.details);
        
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

}
