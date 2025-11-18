import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICustomerActivityLogFilter } from '../customer.model';
import { CustomerService } from '../customer.service';
import {
  ActivityStatusEnum,
  ActivityTypeEnum,
} from 'src/app/shared/Entity/customer-activity.enum';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { format } from 'date-fns';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'app-customer-activity-log',
  templateUrl: './customer-activity-log.component.html',
  styleUrls: ['./customer-activity-log.component.scss'],
  standalone: false
})
export class CustomerActivityLogComponent {
  queryModel: ICustomerActivityLogFilter = new ICustomerActivityLogFilter(
    0,
    10
  );
  activityLogs: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  activityStatusList = [
    { name: 'Initiate', value: '1' },
    { name: 'Success', value: '2' },
    { name: 'Pending', value: '3' },
    { name: 'Failed', value: '4' },
  ];
  activityTypeList = [
    { value: 'AD101', name: 'Add money from card' },
    { value: 'AD102', name: 'Add money from bank' },
    { value: 'LG101', name: 'Login' },
    { value: 'LG102', name: 'Logout' },
    { value: 'CP103', name: 'Change Pin' },
    { value: 'PP104', name: 'Profile Photo Change' },
    { value: 'DN105', name: 'Display Name Change' },
    { value: 'BM106', name: 'Biometric Status Change' },
    { value: 'MP202', name: 'Merchant bill Payment' },
    { value: 'DESCO203', name: 'DESCO Bill Payment' },
    { value: 'MXP202', name: 'Merchant External Payment' },
    { value: 'DPDC203', name: 'DPDC Bill Payment' },
    { value: 'AKASH203', name: 'Akash Bill Payment' },
    { value: 'WASA203', name: 'WASA Bill Payment' },
    { value: 'MBR204', name: 'Mobile Recharge Prepaid' },
    { value: 'MBR205', name: 'Mobile Recharge Postpaid' },
    { value: 'NSU205', name: 'North South University' },
    { value: '500', name: 'Wallet To Wallet Transfer' },
    { value: '501', name: 'Request Money' },
    { value: 'SM101', name: 'Send Money From Pocket Wallet To Bank' },
    { value: 'MSM101', name: 'Merchant Send Money From Pocket Wallet To Bank' },
  ];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  //requestVisible: boolean = false;
  //responseVisible: boolean = false;
  visible: boolean = false;
  request: any;
  response: any;
  metadata: any;
  requestTableData: any;
  responseTableData: any;
  metadataTableData: any;
  isRawDataReq = false;
  isRawDataRes = false;
  isRawDataMeta = false;
  error?: string;
  stringRequest: boolean = false;
  stringResponse: boolean = false;
  stringMetadata: boolean = false;

  // Dynamic labels (default fallbacks)
  userIdentityLabel: string = 'Wallet No.';
  activityTypeLabel: string = 'Activity Type';
  activityStatusLabel: string = 'Activity Status';
  fromDateLabel: string = 'From Date';
  toDateLabel: string = 'To Date';

  // Download request
  filterRangeInDays: number = 7;
  showDownloadConfirmModal: boolean = false;
  downloadDateRangeText: string = '';

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private customerService: CustomerService
  ) {}

  ngOnInit() {
    // Load report definition to populate filter dropdowns dynamically
    this.customerService.getDynamicReportAll('R-USER-ACTIVITY-LOG').subscribe({
      next: (res) => {
        const defs = Array.isArray(res?.data) ? res.data : [];
        const def = defs.find(
          (d: any) => d.reportCode === 'R-USER-ACTIVITY-LOG'
        );
        if (def?.dynamicParameterDtoList) {
          this.applyDynamicParameters(def.dynamicParameterDtoList);
        }
        if (def?.filterRangeInDays) {
          this.filterRangeInDays = def.filterRangeInDays;
        }
      },
      error: (err) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  private applyDynamicParameters(params: any[]) {
    const findParam = (key: string) =>
      params.find((p) => p.parameterKey === key);

    const statusParam = findParam('status');
    if (
      statusParam?.hasDropdown &&
      Array.isArray(statusParam.dropdownOptionDtoList)
    ) {
      this.activityStatusList = statusParam.dropdownOptionDtoList.map(
        (opt: any) => ({
          name: opt.displayText,
          value: opt.value,
        })
      );
    }
    if (statusParam?.parameterDisplayName) {
      this.activityStatusLabel = statusParam.parameterDisplayName;
    }

    const typeParam = findParam('activityType');
    if (
      typeParam?.hasDropdown &&
      Array.isArray(typeParam.dropdownOptionDtoList)
    ) {
      this.activityTypeList = typeParam.dropdownOptionDtoList.map(
        (opt: any) => ({
          name: opt.displayText,
          value: opt.value,
        })
      );
    }
    if (typeParam?.parameterDisplayName) {
      this.activityTypeLabel = typeParam.parameterDisplayName;
    }

    const userParam = findParam('userIdentity');
    if (userParam?.parameterDisplayName) {
      this.userIdentityLabel = userParam.parameterDisplayName;
    }

    const fromParam = findParam('fromDate');
    if (fromParam?.parameterDisplayName) {
      this.fromDateLabel = fromParam.parameterDisplayName;
    }

    const toParam = findParam('toDate');
    if (toParam?.parameterDisplayName) {
      this.toDateLabel = toParam.parameterDisplayName;
    }
    // fromDate/toDate are already bound to custom calendars
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.customerService.activityLog(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.activityLogs = [...res.body.data.data];
      },
      error: (err: any) => {
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent): void {
    // Handle null values from TableLazyLoadEvent
    const rows = event.rows ?? 10;
    const first = event.first ?? 0;

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      // Format dates without timezone conversion
      const fromDate = new Date(this.queryModel.fromDate);
      const toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = format(fromDate, 'yyyy-MM-dd');
      this.queryModel.toDate = format(toDate, 'yyyy-MM-dd');
    }

    if (
      this.queryModel.userIdentity ||
      this.queryModel.activityTypeName ||
      this.queryModel.activityTypeCode ||
      this.queryModel.activityStatusCode ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new ICustomerActivityLogFilter(0, 10);
    this.getList();
    op.hide();
  }

  showRequest(activityLog: any) {
    this.stringRequest = false;
    this.stringResponse = false;
    this.stringMetadata = false;

    if (!activityLog.request.trim().startsWith('{')) {
      this.stringRequest = true;
      this.request = activityLog.request;
    }
    if (!activityLog.response.trim().startsWith('{')) {
      this.stringResponse = true;
      this.response = activityLog.response;
    }

    this.visible = true;
    this.error = activityLog.error;
    this.request = JSON.parse(activityLog.request);
    this.requestTableData = Object.keys(this.request).map((key) => ({
      key,
      value: this.request[key],
    }));

    this.response = JSON.parse(activityLog.response);
    this.responseTableData = Object.keys(this.response).map((key) => ({
      key,
      value: this.response[key],
    }));

    // Handle metadata if it exists
    if (activityLog.metaData) {
      if (!activityLog.metaData.trim().startsWith('{')) {
        this.stringMetadata = true;
        this.metadata = activityLog.metaData;
      } else {
        this.metadata = JSON.parse(activityLog.metaData);
        this.metadataTableData = Object.keys(this.metadata).map((key) => ({
          key,
          value: this.metadata[key],
        }));
      }
    } else {
      this.metadata = null;
      this.metadataTableData = null;
    }
  }

  // showResponse(activityLog: any) {
  //   this.responseVisible = true;
  //   this.response = JSON.parse(activityLog.response);
  //   this.responseTableData = Object.keys(this.response).map(key => ({ key, value: this.response[key] }));
  // }

  toggleViewReq() {
    this.isRawDataReq = !this.isRawDataReq;
  }

  toggleViewRes() {
    this.isRawDataRes = !this.isRawDataRes;
  }

  toggleViewMeta() {
    this.isRawDataMeta = !this.isRawDataMeta;
  }

  toggleReq() {
    if (!this.visible) {
      this.isRawDataReq = false;
      this.request = null;
      this.requestTableData = null;

      this.isRawDataRes = false;
      this.responseTableData = null;
      this.response = null;

      this.isRawDataMeta = false;
      this.metadata = null;
      this.metadataTableData = null;
    }
  }

  // Download request methods
  onDownloadRequest() {
    // Validate date range
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const from = new Date(this.queryModel.fromDate);
      const to = new Date(this.queryModel.toDate);
      const diffTime = Math.abs(to.getTime() - from.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > this.filterRangeInDays) {
        this.alertService.showErrorMessage(
          `Download request date range cannot exceed ${this.filterRangeInDays} days. Please adjust the date range for download.`
        );
        return;
      }

      this.downloadDateRangeText = `${from.toLocaleDateString()} to ${to.toLocaleDateString()}`;
    } else if (this.queryModel.fromDate || this.queryModel.toDate) {
      this.alertService.showErrorMessage(
        'Please select both From Date and To Date for download request.'
      );
      return;
    } else {
      // Default to today
      const today = new Date();
      this.downloadDateRangeText = today.toLocaleDateString();
    }

    this.showDownloadConfirmModal = true;
  }

  confirmDownload() {
    const payload: any = {
      reportCode: 'R-USER-ACTIVITY-LOG',
    };

    // Add parameters if set
    if (this.queryModel.userIdentity) {
      payload.userIdentity = this.queryModel.userIdentity;
    }
    if (this.queryModel.activityTypeCode) {
      payload.activityType = this.queryModel.activityTypeCode;
    }
    if (this.queryModel.activityStatusCode) {
      payload.status = this.queryModel.activityStatusCode;
    }

    // Handle date range - if no dates selected, default to today
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const from = new Date(this.queryModel.fromDate);
      const to = new Date(this.queryModel.toDate);
      payload.fromDate = format(from, 'yyyy-MM-dd');
      payload.toDate = format(to, 'yyyy-MM-dd');
    } else {
      // Default to today if no date is selected
      const today = new Date();
      payload.fromDate = format(today, 'yyyy-MM-dd');
      payload.toDate = format(today, 'yyyy-MM-dd');
    }

    this.customerService.generateDynamicReport(payload).subscribe({
      next: (res) => {
        this.showDownloadConfirmModal = false;
        if (res?.responseCode === 'S100000') {
          this.alertService.showSuccessMessage(
            res.responseMessage || 'Report generation requested successfully'
          );
        } else {
          this.alertService.showErrorMessage(
            res?.responseMessage || 'Failed to request report generation'
          );
        }
      },
      error: (err) => {
        this.showDownloadConfirmModal = false;
        this.alertService.showErrorMessage('Error requesting report generation');
      },
    });
  }

  cancelDownload() {
    this.showDownloadConfirmModal = false;
  }

  // toggleRes() {
  //   if(!this.responseVisible) {
  //     this.isRawDataRes = false;
  //     this.responseTableData = null;
  //     this.response = null;
  //   }
  // }
}
