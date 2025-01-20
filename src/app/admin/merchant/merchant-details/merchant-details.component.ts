import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantDetailsService } from './merchant-details.service';
import { CommonService } from 'src/app/shared/services/common.service';
@Component({
  selector: 'app-merchant-details',
  templateUrl: './merchant-details.component.html',
  styleUrls: ['./merchant-details.component.scss'],
})
export class MerchantDetailsComponent {
  merchant: any;

  constructor(
    private merchantDetailsService: MerchantDetailsService,
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private alertService: AlertService,
    private location: Location, 
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getMerchantDetails(mobile);
    }
  }

  getMerchantDetails(mobile: any) {
    this.merchantDetailsService.getMerchantDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.merchant = res.body.data;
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
        this.route.navigate(['/admin', 'merchant/pending-list']);
      },
    });
  }
  goBack(): void {
    this.location.back();
  }

  getImageUrl(imageUrl: string) {
    return this.commonService.getImageUrl(imageUrl);
  }
}
