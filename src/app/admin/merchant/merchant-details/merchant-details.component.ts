import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatNumberWithFourDecimals, IMAGE_BASE_URL } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantDetailsService } from './merchant-details.service';

@Component({
    selector: 'app-merchant-details',
    templateUrl: './merchant-details.component.html',
    styleUrls: ['./merchant-details.component.scss'],
    standalone: false
})
export class MerchantDetailsComponent {
  merchant: any;
  imageLoadingStates: { [key: string]: boolean } = {};
  isLoading: boolean = false;
  imageUrls: { [key: string]: string } = {};
  bankInfo: any;
  chargeConfigStatus: 'pending' | 'completed' | undefined = undefined;
  isChargeConfigLoading: boolean = true;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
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
      this.getMerchantBankList(mobile);
      this.checkChargeConfigStatus(mobile);
    }
  }

  checkChargeConfigStatus(mobile: string) {
    this.isChargeConfigLoading = true;
    this.merchantDetailsService
      .getMerchantChargeConfigStatus(mobile)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.chargeConfigStatus = res.body.data ? 'completed' : 'pending';
          } else {
            this.alertService.showAlertMessage(
              res.body.responseCode,
              res.body.responseMessage
            );
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
        complete: () => {
          this.isChargeConfigLoading = false;
        },
      });
  }

  getMerchantBankList(mobile: any) {
    this.merchantDetailsService.getMerchantBankList(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bankInfo = res.body.data?.data[0];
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
  preloadImages() {
    const imageKeys = [
      'nidFrontImageData',
      'nidBackImageData',
      'signatureImageData',
      'liveSelfieImageData',
      'tradeLicenseAttachment',
    ];

    imageKeys.forEach((key) => {
      const imageData = this.merchant?.ekycData?.[key];
      if (imageData) {
        this.imageLoadingStates[key] = true;
        const url = this.commonService.getImageUrl(imageData);
        this.imageUrls[key] = url;

        const img = new Image();
        img.onload = () => {
          this.imageLoadingStates[key] = false;
        };
        img.onerror = () => {
          this.imageLoadingStates[key] = false;
        };
        img.src = url;
      }
    });
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }

  isImageLoading(path: string): boolean {
    if (!path) return false;
    return this.imageLoadingStates[path] || false;
  }
  goBack(): void {
    this.location.back();
  }
  navigateTo(route: string): void {
    this.route.navigate([route, this.merchant.phoneNo]);
  }
  navigateToEdit() {
    this.navigateTo('/admin/merchant/edit');
  }
  naviegateToPraEdit() {
    this.navigateTo('/admin/pra/edit');
  }
}
