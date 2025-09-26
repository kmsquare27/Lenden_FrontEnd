import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { SliderBannerService } from '../slider-banner.service';

@Component({
    selector: 'app-slider-banner-details',
    templateUrl: './slider-banner-details.component.html',
    styleUrls: ['./slider-banner-details.component.scss'],
    standalone: false
})
export class SliderBannerDetailsComponent {
  details:any;
  storeLinkedFeatureName : any[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private sliderBannerService: SliderBannerService,
  ) { }

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    this.linkedFeature();
    this.fetchSliderBannerDetails(id);
  }

  linkedFeature(){
    this.sliderBannerService.getlinkedFeatureTypeDropDown().subscribe({
      next: (res : any) => {
        this.storeLinkedFeatureName = res.data;
      }
    });
  }

  getFeatureName(featureCode: string): string | undefined {
    const foundFeature = this.storeLinkedFeatureName.find(item => item.featureCode === featureCode);
    return foundFeature ? foundFeature.featureName : undefined;
  }

  fetchSliderBannerDetails(id:any) {
    this.sliderBannerService.sliderBannerDetails(id).subscribe({
      next: (res: any) => {
        this.details = res.body.data;
        console.log(this.details);
        
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  openImageInNewTab(imageUrl: string) {
    window.open(imageUrl, '_blank');
  }
}
