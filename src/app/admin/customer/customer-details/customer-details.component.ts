import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CustomerDetailsService } from './customer-details.service';

@Component({
  selector: 'app-customer-details',
  templateUrl: './customer-details.component.html',
  styleUrls: ['./customer-details.component.scss'],
})
export class CustomerDetailsComponent implements OnInit {
  customer: any;
  imageLoadingStates: { [key: string]: boolean } = {};
  isLoading: boolean = false;
  imageUrls: { [key: string]: string } = {};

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

  getImageUrl(imageData: any): string {
    if (!imageData) return '';

    const imageKey = imageData.split('/').pop();
    if (this.imageUrls[imageKey]) {
      return this.imageUrls[imageKey];
    }

    const url = this.commonService.getImageUrl(imageData);
    this.imageUrls[imageKey] = url;
    return url;
  }

  isImageLoading(imageData: any): boolean {
    if (!imageData) return false;
    const imageKey = imageData.split('/').pop();
    return this.imageLoadingStates[imageKey] || false;
  }

  goBack() {
    this.location.back();
  }
}
