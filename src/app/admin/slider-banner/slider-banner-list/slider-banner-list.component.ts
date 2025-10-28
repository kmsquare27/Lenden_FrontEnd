import { Component } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { SliderBannerService } from '../slider-banner.service';
import { ISliderBanner } from '../slider-banner.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-slider-banner-list',
  templateUrl: './slider-banner-list.component.html',
  styleUrls: ['./slider-banner-list.component.scss'],
})
export class SliderBannerListComponent {
  queryModel: ISliderBanner = new ISliderBanner(0, 10);
  totalSize: any;
  sliderBanners: any;
  storeLinkedFeatureName: any[] = [];

  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' },
  ];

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

  schedulingTypes = [
    { value: 1, name: 'Now' },
    { value: 2, name: 'Scheduled' },
  ];

  constructor(
    private commonService: CommonService,
    private alertService: AlertService,
    private sliderBannerService: SliderBannerService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.linkedFeature();
  }

  linkedFeature() {
    this.sliderBannerService.getlinkedFeatureTypeDropDown().subscribe({
      next: (res: any) => {
        this.storeLinkedFeatureName = res.data;
      },
    });
  }

  getFeatureName(value: any) {
    if (!value) return 'None';
    return (
      this.storeLinkedFeatureName.find(
        (feature) => feature.featureCode === value
      )?.featureName ?? value
    );
  }

  getStatus(value: any) {
    return this.status.find((el) => el.value == value)?.name ?? '';
  }

  getUserType(value: any) {
    return this.userTypes.find((el) => el.value == value)?.name ?? '';
  }

  getSchedulingType(value: any) {
    return this.schedulingTypes.find((el) => el.value == value)?.name ?? '';
  }

  formatDate(dateString: string) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return this.datePipe.transform(date, 'dd/MM/yyyy HH:mm') || '';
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

  bannerList() {
    this.sliderBannerService.sliderBannerList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;

        this.sliderBanners = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.bannerList();
  }

  onFilter(op: OverlayPanel, event: any) {
    // Reset pagination to first page when filtering
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;
    this.bannerList();
    // Close the overlay panel after applying filters
    op.hide();
  }

  onReset(op: OverlayPanel, event: any) {
    // Reset all filter properties
    this.queryModel = new ISliderBanner(0, 10);
    this.bannerList();
    // Close the overlay panel after resetting
    op.hide();
  }
}
