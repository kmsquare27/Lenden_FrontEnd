import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ConfirmationService,
  MessageService,
  PrimeNGConfig,
} from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CustomerService } from '../../customer/customer.service';
import { CustomerCareManagmentService } from '../customer-care-managment.service';
import { ITransactionHistoryResponse } from '../models/ITransactionHistoryResponse';
import { DepositAddMoneyFilter } from '../models/disputeFilter';

@Component({
  selector: 'app-deposit-add-money',
  templateUrl: './deposit-add-money.component.html',
  styleUrls: ['./deposit-add-money.component.scss'],
})
export class DepositAddMoneyComponent implements OnInit {
  transactionHistories: ITransactionHistoryResponse | any = null;
  queryModel: DepositAddMoneyFilter = new DepositAddMoneyFilter(0, 10);
  totalSize: number = 0;
  customerId: any;
  visible: boolean = false;
  transactionInfos?: any;
  finTxnId?: any; // Make sure this line is present with the correct type

  searchingForm: FormGroup = this.fb.group({
    walletNo: [null],
    fromDate: [null],
    toDate: [null],
  });

  pendingToSuccessForm: FormGroup = this.fb.group({
    finTxnId: [null],
  });
  constructor(
    private fb: FormBuilder,
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    protected disputeService: CustomerCareManagmentService,
    protected customerService: CustomerService,
    protected confirmationService: ConfirmationService,
    private primengConfig: PrimeNGConfig,
    private route: Router
  ) {}

  ngOnInit() {
    this.primengConfig.ripple = true;
    this.getTransactionHistory();
  }

  getTransactionHistory() {
    this.disputeService
      .getAllFailedAndPendingTransactionHistory(this.queryModel)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.transactionHistories = [...res.data.data];
            this.alertService.showSuccessMessage(
              res.responseCode,
              res.responseMessage
            );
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
    this.getTransactionHistory();
  }

  onSearch() {
    if (this.queryModel.transactionRef) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getTransactionHistory();
    }
  }

  onDetails(transactionRef: string): void {
    this.visible = true;
    this.disputeService
      .getTransactionByTransactionRefNo(transactionRef)
      .subscribe({
        next: (res: any) => {
          // console.log(res);
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.transactionInfos = res.data;
            // this.transactionHistories = [...res.data.data];
            this.alertService.showSuccessMessage(
              res.responseCode,
              res.responseMessage
            );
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

  onRefundTransaction(transactionRef: string) {
    this.disputeService.depositAddMoneyFromBank(transactionRef).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          // this.transactionInfos = res.data;
          this.alertService.showSuccessMessage(
            res.responseCode,
            res.responseMessage
          );
          this.visible = false;
          this.getTransactionHistory();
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

  onReset() {
    this.queryModel.transactionRef = null;
    // this.getTransactionHistory();
    this.transactionHistories = [];
  }
}
