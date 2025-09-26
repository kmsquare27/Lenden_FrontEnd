import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICustomerActivityLogFilter } from '../customer.model';
import { CustomerService } from '../customer.service';
import { ActivityStatusEnum, ActivityTypeEnum } from 'src/app/shared/Entity/customer-activity.enum';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';

@Component({
    selector: 'app-customer-activity-log',
    templateUrl: './customer-activity-log.component.html',
    styleUrls: ['./customer-activity-log.component.scss'],
    standalone: false
})
export class CustomerActivityLogComponent {
  queryModel: ICustomerActivityLogFilter = new ICustomerActivityLogFilter(0, 10);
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
    { value: "AD101", name: "Add money from card" },
    { value: "AD102", name: "Add money from bank" },
    { value: "LG101", name: "Login" },
    { value: "LG102", name: "Logout" },
    { value: "CP103", name: "Change Pin" },
    { value: "PP104", name: "Profile Photo Change" },
    { value: "DN105", name: "Display Name Change" },
    { value: "BM106", name: "Biometric Status Change" },
    { value: "MP202", name: "Merchant bill Payment" },
    { value: "DESCO203", name: "DESCO Bill Payment" },
    { value: "MXP202", name: "Merchant External Payment" },
    { value: "DPDC203", name: "DPDC Bill Payment" },
    { value: "AKASH203", name: "Akash Bill Payment" },
    { value: "WASA203", name: "WASA Bill Payment" },
    { value: "MBR204", name: "Mobile Recharge Prepaid" },
    { value: "MBR205", name: "Mobile Recharge Postpaid" },
    { value: "NSU205", name: "North South University" },
    { value: "500", name: "Wallet To Wallet Transfer" },
    { value: "501", name: "Request Money" },
    { value: "SM101", name: "Send Money From Pocket Wallet To Bank" },
    { value: "MSM101", name: "Merchant Send Money From Pocket Wallet To Bank" },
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

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private customerService: CustomerService
  ) {
  }

  ngOnInit() { }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    console.log(this.activityStatusList);

    this.customerService.activityLog(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.activityLogs = [...res.body.data.data];
          console.log(this.activityLogs);
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }


    if (
      this.queryModel.userIdentity ||
      this.queryModel.activityTypeName ||
      this.queryModel.activityTypeCode ||
      this.queryModel.activityStatusCode ||
      (this.queryModel.fromDate && this.queryModel.toDate)) {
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

    if(!activityLog.request.trim().startsWith('{')) {this.stringRequest = true;this.request=activityLog.request}
    if(!activityLog.response.trim().startsWith('{')) {this.stringResponse = true;this.response=activityLog.response}

    this.visible = true;
    this.error = activityLog.error;
    this.request = JSON.parse(activityLog.request);
    this.requestTableData = Object.keys(this.request).map(key => ({ key, value: this.request[key] }));

    this.response = JSON.parse(activityLog.response);
    this.responseTableData = Object.keys(this.response).map(key => ({ key, value: this.response[key] }));

    // Handle metadata if it exists
    if (activityLog.metaData) {
      if(!activityLog.metaData.trim().startsWith('{')) {
        this.stringMetadata = true;
        this.metadata = activityLog.metaData;
      } else {
        this.metadata = JSON.parse(activityLog.metaData);
        this.metadataTableData = Object.keys(this.metadata).map(key => ({ key, value: this.metadata[key] }));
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
    if(!this.visible) {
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

  // toggleRes() {
  //   if(!this.responseVisible) {
  //     this.isRawDataRes = false;
  //     this.responseTableData = null;
  //     this.response = null;
  //   }
  // }
}
