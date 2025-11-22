import { Component, OnInit } from '@angular/core';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CustomerCareManagmentService } from '../customer-care-managment.service';
import { IPinResetHistoryFilter } from '../models/IPinResetHistoryFilter';
import { ICustomerPinResetHistory } from '../models/ICustomerPinResetHistory';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-customer-care-reset-pin-change-history',
    templateUrl: './customer-care-reset-pin-change-history.component.html',
    styleUrls: ['./customer-care-reset-pin-change-history.component.scss'],
    standalone: false
})
export class CustomerCareResetPinChangeHistoryComponent implements OnInit {
  customerPinResetHistories: ICustomerPinResetHistory[] | any[] = [];
  queryModel: IPinResetHistoryFilter = new IPinResetHistoryFilter(0, 10);
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  searchingForm: FormGroup = this.fb.group({
    passwordChangeBy: [null],
    firstName:[null],
    userIdentity: [null],
  });

  constructor(
    private fb: FormBuilder,
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private customerCareService: CustomerCareManagmentService,
    ) {}


  ngOnInit() {}

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {...this.commonService.getPaginationQuery(event, this.queryModel)};
    this.getPinResetHistoryList();

  }


  protected getPinResetHistoryList() {
    this.customerCareService.getPinResetHistoryList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.customerPinResetHistories = res.body.data.data;
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      },
    });
  }

  onSearch() {
    this.queryModel.passwordChangeBy = this.searchingForm.get('passwordChangeBy')?.value;
    this.queryModel.firstName = this.searchingForm.get('firstName')?.value;
    this.queryModel.userIdentity = this.searchingForm.get('userIdentity')?.value;
    this.loadData({ first: 0, rows: 10 });
  }

  protected onReset() {
    this.searchingForm.get('passwordChangeBy')?.setValue(null);
    this.searchingForm.get('firstName')?.setValue(null);
    this.searchingForm.get('userIdentity')?.setValue(null);
    this.loadData({ first: 0, rows: 10 });
  }


}
