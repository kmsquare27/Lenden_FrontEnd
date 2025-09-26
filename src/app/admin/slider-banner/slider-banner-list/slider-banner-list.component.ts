import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { SliderBannerService } from '../slider-banner.service';
import { ISliderBanner } from '../slider-banner.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { log } from 'console';

@Component({
    selector: 'app-slider-banner-list',
    templateUrl: './slider-banner-list.component.html',
    styleUrls: ['./slider-banner-list.component.scss'],
    standalone: false
})
export class SliderBannerListComponent {
  queryModel: ISliderBanner = new ISliderBanner(0, 10);
  totalSize : any;
  sliderBanners : any;
  storeLinkedFeatureName : any[] = [];

  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' }
  ];
  
  platform = [
    { value: 1, name: 'Customer' },
    { value: 2, name: 'Merchant' }
  ];


  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private sliderBannerService: SliderBannerService,
    protected confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    this.linkedFeature();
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

  getStatus(value: any) {
    return this.status.find(el => el.value == value)?.name ?? '';
  }

  getPlatform(value: any) {
    return this.platform.find(el => el.value == value)?.name ?? '';
  }

  bannerList() {
    this.sliderBannerService.sliderBannerList(this.queryModel).subscribe({
      next: (res: any) => {
        console.log(res);
        
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;

        this.sliderBanners = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }


  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.bannerList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel.fromDate || this.queryModel.toDate
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.bannerList();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    
    this.queryModel = new ISliderBanner(0, 10);
    this.bannerList();
    op.toggle(event);
  }


}
