import { Component, OnInit, ViewChild } from '@angular/core';
import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ActivityFilter, IActivity } from '../activity.model';
import { ActivityService } from '../activity.service';
import { ButtonModule } from 'primeng/button';
import { Calendar } from 'primeng/calendar';
@Component({
    selector: 'app-actvity-list',
    templateUrl: './actvity-list.component.html',
    styleUrls: ['./actvity-list.component.scss'],
    standalone: false
})
export class ActvityListComponent implements OnInit {
  queryModel: ActivityFilter = new ActivityFilter(0, 10);
  totalSize: number = 0;
  activityList: IActivity[] = [];
  dropdownItems: any[] = [{ id: 0, typeName: 'All' }];

  constructor(
    private activityService: ActivityService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.getFeatureTypeDropDown();
  }

  updateQueryModel(event: any) {
    this.queryModel.toDate = event.query.toDate;
    this.queryModel.fromDate = event.query.fromDate;
  }

  // setMinMaxDate() {
  //   this.maxFromDate = new Date(this.queryModel.toDate);
  //   this.minToDate = new Date(this.queryModel.fromDate);
  //   this.minFromDate = new Date(this.queryModel.fromDate);
  // }

  // setDay(type: string) {
  //   if (type === 'from') this.queryModel.fromDate = new Date();
  //   if (type === 'to') this.queryModel.toDate = new Date();
  //   this.calendar.overlayVisible = false;
  //   this.calendar1.overlayVisible = false;
  // }

  // setDays(count: number) {
  //   this.queryModel.fromDate = new Date(
  //     Date.now() - count * 24 * 60 * 60 * 1000
  //   );
  //   this.queryModel.toDate = new Date();
  //   this.calendar.overlayVisible = false;
  //   this.calendar1.overlayVisible = false;
  // }

  // reset() {
  //   this.queryModel.fromDate = null;
  //   this.queryModel.toDate = null;
  //   this.calendar.overlayVisible = false;
  //   this.calendar1.overlayVisible = false;
  // }

  getFeatureTypeDropDown() {
    this.activityService.getFeatureDropDown().subscribe({
      next: (res: any) => {
        this.dropdownItems = [...this.dropdownItems, ...res.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getActivity() {
    this.activityService.getActivityList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.activityList = [...res.data.data];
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

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getActivity();
  }

  onFilter() {
    this.queryModel.fromDate = this.queryModel?.fromDate
      ? this.commonService
          .getUTCDate(this.queryModel.fromDate)
          .toISOString()
          .split('T')[0]
      : null;
    this.queryModel.toDate = this.queryModel?.toDate
      ? this.commonService
          .getUTCDate(this.queryModel.toDate)
          .toISOString()
          .split('T')[0]
      : null;

    if (
      this.queryModel.userName ||
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.searchString ||
      this.queryModel.featureId
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getActivity();
    }
  }

  onReset() {
    this.queryModel = new ActivityFilter(0, 10);
    this.getActivity();
  }
}
