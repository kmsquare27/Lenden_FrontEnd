import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatNumberWithFourDecimals, IMAGE_BASE_URL } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DistributorDetailsService } from './distributor-details.service';

@Component({
    selector: 'app-distributor-details',
    templateUrl: './distributor-details.component.html',
    styleUrls: ['./distributor-details.component.scss'],
    standalone: false
})
export class DistributorDetailsComponent implements OnInit {
  distributor: any;
  imageLoadingStates: { [key: string]: boolean } = {};
  isLoading: boolean = false;
  imageUrls: { [key: string]: string } = {};
  bankInfo: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private activatedRoute: ActivatedRoute,
    private distributorDetailsService: DistributorDetailsService,
    private route: Router,
    private alertService: AlertService,
    private location: Location,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getDistributorDetails(mobile);
      this.getDistributorBankList(mobile);
    }
  }

  getDistributorBankList(mobile: any) {
    this.distributorDetailsService.getDistributorBankList(mobile).subscribe({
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

  getDistributorDetails(mobile: any) {
    this.distributorDetailsService.getDistributorDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.distributor = res.body.data;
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
        this.route.navigate(['/admin', 'distributor/pending-list']);
      },
    });
  }
  goBack(): void {
    this.location.back();
  }
  preloadImages() {
    const imageKeys = [
      'nidFrontImageData',
      'nidBackImageData',
      'signatureImageData',
      'liveSelfieImageData',
    ];

    imageKeys.forEach((key) => {
      const imageData = this.distributor?.ekycData?.[key];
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

  navigateToEdit(): void {
    if (this.distributor?.phoneNo) {
      this.route.navigate(['/admin/distributor/registration'], {
        queryParams: { mobile: this.distributor.phoneNo, mode: 'edit' },
      });
    }
  }
}
