import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CustomerDetailsService } from './customer-details.service';
import { formatNumberWithFourDecimals, IMAGE_BASE_URL } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-customer-details',
    templateUrl: './customer-details.component.html',
    styleUrls: ['./customer-details.component.scss'],
    standalone: false
})
export class CustomerDetailsComponent implements OnInit {
  customer: any;
  imageLoadingStates: { [key: string]: boolean } = {};
  isLoading: boolean = false;
  imageUrls: { [key: string]: string } = {};
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private customerDetailsService: CustomerDetailsService,
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private alertService: AlertService,
    private location: Location,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getCustomerDetails(mobile);
    }
  }

  getCustomerDetails(mobile: any) {
    this.isLoading = true;
    this.customerDetailsService.getCustomerDetails(mobile).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.customer = res.body.data;
          this.preloadImages();
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.isLoading = false;
        this.alertService.showAlertMessage(
          err.error.responseCode,
          err.error.responseMessage
        );
        this.route.navigate(['/admin', 'customers/all']);
      },
    });
  }

  preloadImages() {
    const imageKeys = [
      'nidFrontImageData',
      'nidBackImageData',
      'signatureImageData',
      'liveSelfieImageData',
    ];

    imageKeys.forEach((key) => {
      const imageData = this.customer?.ekycData?.[key];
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
  navigateToEdit() {
    this.route.navigate(['/admin/customers/edit', this.customer.phoneNo]);
  }

  goBack() {
    this.location.back();
  }
}
