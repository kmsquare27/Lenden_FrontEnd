import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { SliderBannerService } from '../slider-banner.service';

@Component({
  selector: 'app-slider-banner-details',
  templateUrl: './slider-banner-details.component.html',
  styleUrls: ['./slider-banner-details.component.scss'],
})
export class SliderBannerDetailsComponent {
  details: any;
  storeLinkedFeatureName: any[] = [];

  // User type mappings
  userTypes = [
    { value: 1, name: 'Customer' },
    { value: 2, name: 'Merchant' },
    { value: 3, name: 'Agent' },
    { value: 4, name: 'Distributor' },
    { value: 5, name: 'DSO' },
    { value: 6, name: 'Self' },
    { value: 7, name: 'Admin' },
    { value: 8, name: 'Retail Merchant' },
    { value: -1, name: 'All' },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private location: Location,
    private commonService: CommonService,
    private alertService: AlertService,
    private sliderBannerService: SliderBannerService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    this.linkedFeature();
    this.fetchSliderBannerDetails(id);
  }

  linkedFeature() {
    this.sliderBannerService.getlinkedFeatureTypeDropDown().subscribe({
      next: (res: any) => {
        this.storeLinkedFeatureName = res.data;
      },
    });
  }

  getFeatureName(featureCode: string): string | undefined {
    const foundFeature = this.storeLinkedFeatureName.find(
      (item) => item.featureCode === featureCode
    );
    return foundFeature ? foundFeature.featureName : undefined;
  }

  getUserTypeName(userTypeValue: number): string {
    return (
      this.userTypes.find((type) => type.value === userTypeValue)?.name ||
      'Unknown'
    );
  }

  onBannerImageClick(bannerUrl: string) {
    if (bannerUrl && bannerUrl.trim() !== '') {
      // Open banner URL in new tab
      window.open(bannerUrl, '_blank');
    } else {
      // Show message if no URL available
      this.alertService.showCommonAlertMessage(
        'No banner URL available for this item',
        'INFO'
      );
    }
  }

  onImageHover(event: any) {
    if (this.details?.bannerUrl && this.details.bannerUrl.trim() !== '') {
      event.target.style.transform = 'scale(1.02)';
    }
  }

  onImageLeave(event: any) {
    event.target.style.transform = 'scale(1)';
  }

  fetchSliderBannerDetails(id: any) {
    this.sliderBannerService.sliderBannerDetails(id).subscribe({
      next: (res: any) => {
        this.details = res.body.data;
        console.log(this.details);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  goBack(): void {
    // Try to go back in browser history first
    this.location.back();

    // Fallback: if no history or after a timeout, navigate to slider banner list
    setTimeout(() => {
      if (this.router.url.includes('/admin/slider-banner/details')) {
        this.router.navigate(['/admin/slider-banner']);
      }
    }, 100);
  }
}
