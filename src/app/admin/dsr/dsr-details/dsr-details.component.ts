import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DsrDetailsService } from './dsr-details.service';
import { IMAGE_BASE_URL } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-dsr-details',
    templateUrl: './dsr-details.component.html',
    styleUrls: ['./dsr-details.component.scss'],
    standalone: false
})
export class DsrDetailsComponent {
  dsr: any;
  imageLoadingStates: { [key: string]: boolean } = {};
  isLoading: boolean = false;
  imageUrls: { [key: string]: string } = {};

  constructor(
    private dsrDetailsService: DsrDetailsService,
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private alertService: AlertService,
    private location: Location,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getDsrDetails(mobile);
    }
  }

  getDsrDetails(mobile: any) {
    this.dsrDetailsService.getDsrDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.dsr = res.body.data;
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
        this.route.navigate(['/admin', 'dsr/all']);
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
      const imageData = this.dsr?.ekycData?.[key];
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
  navigateToEdit() {
    this.route.navigate(['/admin/dsr/edit', this.dsr.phoneNo]);
  }
}
