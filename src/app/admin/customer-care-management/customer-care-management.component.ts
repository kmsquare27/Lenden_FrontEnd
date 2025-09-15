import { Component, ViewEncapsulation } from '@angular/core';
import { addDays, isAfter } from 'date-fns';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  getUserTypesAsOptions,
  UserType,
} from 'src/app/shared/common/common.constant';
import { CommonService } from 'src/app/shared/services/common.service';
import { QueryModel } from 'src/app/shared/common/query.model';

@Component({
  selector: 'app-customer-care-management',
  templateUrl: './customer-care-management.component.html',
  styleUrls: ['./customer-care-management.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CustomerCareManagementComponent {
  userTypes: { label: string; value: UserType | null }[] = [
    { label: 'ALL TYPES', value: null },
    ...getUserTypesAsOptions(),
  ];

  queryModel: any = {};

  today: Date = new Date();
  maxTodate: Date = new Date();
  minTodate: Date = new Date();
  transactionStatus: any[] | any = [
    { value: false, label: 'Not Resolved' },
    { value: true, label: 'Resolved' },
  ];

  constructor(private commonService: CommonService) {}

  onChangeUserType(event: any) {
    console.log('Selected User Type:', event);
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.queryModel.fromDate = startDate;
    this.queryModel.toDate = today;
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
  }

  applyFilter(hideOverlay: boolean = true) {
    // this.queryModel.walletAccount ||
    if (
      this.queryModel.featureCode ||
      this.queryModel.isResolved ||
      this.queryModel.transactionAmount ||
      this.queryModel.transactionRefNo ||
      this.queryModel.aggregatorRefId
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.sortBy = 'id';
      this.queryModel.sortOrder = 'desc';
      // if (this.dataTable) {
      //   this.dataTable.first = 0;
      // }

      if (this.queryModel.fromDate && this.queryModel.toDate) {
        const fromDate = this.queryModel.fromDate;
        // const toDate = fromDate;
        const toDate = this.queryModel.toDate;

        this.queryModel.fromDate = fromDate
          ? this.commonService.formatDate(fromDate)
          : null;
        this.queryModel.toDate = toDate
          ? this.commonService.formatDate(toDate)
          : null;
        // this.getAggregatorTransactionMismatch();
      }
      // this.getAggregatorTransactionMismatch();
    }
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.applyFilter();
    op.hide();
  }

  onResetFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.queryModel = new QueryModel(0, 10, 'id', 'desc');

    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const fromDate = this.queryModel.fromDate;
      // const toDate = fromDate;
      const toDate = this.queryModel.toDate;

      this.queryModel.fromDate = fromDate
        ? this.commonService.formatDate(fromDate)
        : null;
      this.queryModel.toDate = toDate
        ? this.commonService.formatDate(toDate)
        : null;
    }

    // if (this.dataTable) {
    // Clear query parameters without navigating away from the current page
    // this.router.navigate([], {
    //   relativeTo: this.route,
    //   queryParams: {},
    //   replaceUrl: true
    // });
    // this.dataTable.reset();
    // }
    // this.isResetting = false;
    op.hide();
  }

  setMaxToDate() {
    const value = this.queryModel.fromDate;
    this.queryModel.toDate = null;

    if (!value) {
      return;
    }

    let nextNumberDays = new Date(value);
    if (isAfter(nextNumberDays, new Date())) {
      nextNumberDays = new Date();
    }
    this.maxTodate = new Date(nextNumberDays);
    this.minTodate = new Date(value);
  }
}
