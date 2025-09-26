import { Component, OnInit } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPromotionBanner, PromotionBannerFilter, linkedFeatureResponse } from '../promotion.models';
import { PromotionService } from '../promotion.service';
import { DatePipe } from '@angular/common';
import { catchError, forkJoin, of } from 'rxjs';
import { Router } from '@angular/router';

@Component({
    selector: 'app-promotion-list',
    templateUrl: './promotion-list.component.html',
    styleUrls: ['./promotion-list.component.scss'],
    standalone: false
})
export class PromotionListComponent implements OnInit {
  queryModel: PromotionBannerFilter = new PromotionBannerFilter(0, 10);
  totalSize: number = 0;
  bannerList: IPromotionBanner[] = [];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  statusList: any;
  fromDate: any;
  toDate: any;
  linkedFeatures!: linkedFeatureResponse [];
  schedulingDropdown: any;

  constructor(
    private promotionService: PromotionService,
    private commonService: CommonService,
    private alertService: AlertService,
    private datePipe: DatePipe,
    private route: Router
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    this.statusList = [
      { label: 'Active', value: true },
      { label: 'Inactive', value: false },
    ];
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  fetchBankList() {
    this.promotionService.getPromotionList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;

        this.bannerList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.fetchBankList();
  }

  onFilter(op: OverlayPanel, event: any) {
    
    this.queryModel.fromDate = new Date(this.fromDate);
    this.queryModel.toDate = new Date(this.toDate);

    this.queryModel.fromDate = this.datePipe.transform(this.fromDate, 'yyyy-MM-dd HH:mm:ss') || '';
    this.queryModel.toDate = this.datePipe.transform(this.toDate, 'yyyy-MM-dd HH:mm:ss') || '';
  
      
    if (
      this.queryModel?.bannerTitle ||
      this.queryModel?.bannerLocation ||
      this.queryModel?.actionCode ||
      this.queryModel?.isActive ||
      this.queryModel?.isActive === false ||
      this.queryModel.fromDate ||
      this.queryModel.toDate
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchBankList();
      op.toggle(event);
    }
    
  }

  onReset(op: OverlayPanel, event: any) {
    this.fromDate = null;
    this.toDate = null;
    this.queryModel = new PromotionBannerFilter(0, 10);
    this.fetchBankList();
    op.toggle(event);
  }

  getDropDowns() {
    forkJoin({
      scheduleTypeResponse: this.promotionService.getScheduleTypeList().pipe(catchError(error => of(error))),
      linkedFeatureResponse: this.promotionService.getlinkedFeatureTypeDropDown().pipe(catchError(error => of(error)))
    }).subscribe({
      next: (res: any) => {
        this.linkedFeatures = [...res?.linkedFeatureResponse.data ?? []];
        this.schedulingDropdown = res?.scheduleTypeResponse.data;
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        this.route.navigateByUrl("/admin/promotion-banner");
      }
    })
  }

  getlinkedFeatureLabel(Code: any) {
    return this.linkedFeatures.find(item => item.featureCode === Code)?.featureName ?? "Unknown";
  }

  getScheduleTypeName(data: any) {
    return this.schedulingDropdown.find((value: any) => value.scheduleTypeCode === data)?.scheduleTypeName
  }

  convertTo12HourFormat(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) return '';
    
    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd hh:mm:ss a');
    return formattedDate ?? '';
  }
}
