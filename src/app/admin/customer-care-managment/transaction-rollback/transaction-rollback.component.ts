import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ICustomerFilter } from '../../customer/customer.model';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService, MessageService, PrimeNGConfig ,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CustomerService } from '../../customer/customer.service';
import { ITransactionHistoryResponse } from '../models/ITransactionHistoryResponse';
import { DisputeFilter } from '../models/disputeFilter';
import { CustomerCareManagmentService } from '../customer-care-managment.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';

@Component({
  selector: 'app-transaction-rollback',
  templateUrl: './transaction-rollback.component.html',
  styleUrls: ['./transaction-rollback.component.scss'],
})
export class TransactionRollbackComponent implements OnInit {

  transactionHistories: ITransactionHistoryResponse | any = null;
  queryModel: DisputeFilter = new DisputeFilter(0, 10);
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  customerId: any;
  visible: boolean = false;
  secondModalVisible:boolean = false;
  transactionInfos?: any;
  finTxnId?: any;

  searchingForm: FormGroup = this.fb.group({
    userIdentity: ['', Validators.required],
    transactionRefNo: ['',Validators.required],
  });

  pendingToSuccessForm: FormGroup = this.fb.group({
    finTxnId: ['', Validators.required],
  })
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
  ) {}

  ngOnInit() {
    this.primengConfig.ripple = true;

  }

  getTransactionHistory() {

    this.queryModel.transactionRefNo = this.searchingForm.get('transactionRefNo')?.value;
    this.queryModel.userIdentity = this.searchingForm.get('userIdentity')?.value;

    this.disputeService.getTransactionHistory(this.queryModel).subscribe({
      next: (res: any) => {
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.transactionHistories = [...res.data.data];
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
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getTransactionHistory();
  }

  onSearch() {
    this.getTransactionHistory();
  }

  onDetails(transactionRef: string): void {
    this.visible = true;
    // console.log(transactionRef);
    this.disputeService.getTransactionByTransactionRefNo(transactionRef).subscribe({
      next: (res: any) => {
        // console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          // console.log(res.data);
          this.transactionInfos = res.data;
          // this.transactionHistories = [...res.data.data];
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


 onRefundTransaction(debitTransactionRefNo: string, fromCbsAccount:string,fromWalletAccount:string, transactionRefNo:string ) {
    let transactionId: any =debitTransactionRefNo;
    let accountId: any=  fromCbsAccount;
    let userIdentity= fromWalletAccount;
    let txnId = transactionRefNo;

    this.disputeService.undoSavingsTransaction(transactionId,accountId,userIdentity,txnId ).subscribe({
      next: (res: any) => {
        // console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage( res.responseCode, res.responseMessage );
          this.getTransactionHistory();
          this.visible = false;
        } else {
          this.alertService.showAlertMessage( res.responseCode, res.responseMessage );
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

  onPendingToSuccess(transactionRef: string) {
    this.secondModalVisible = true;

    this.disputeService.getTransactionByTransactionRefNo(transactionRef)
    .subscribe({
      next: (res: any) => {
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          console.log(res.data);
          this.transactionInfos = res.data;
          // this.transactionHistories = [...res.data.data];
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

  submit(finTxnId:string, transactionRefNo:string, fromWalletAccount:string): void {
    this.secondModalVisible = false;
    let txnId = transactionRefNo;
    let fiTxnId = finTxnId;
    let userIdentity= fromWalletAccount;

    this.disputeService.pendingToSuccessTransaction(txnId, fiTxnId, userIdentity).subscribe({
      next: (res: any) => {
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showAlertMessage( res.responseCode, res.responseMessage );
          this.getTransactionHistory();
          this.visible = false;
        } else {
          this.alertService.showAlertMessage( res.responseCode, res.responseMessage );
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
    this.searchingForm.get('userIdentity')?.setValue(null);
    this.searchingForm.get('transactionRefNo')?.setValue(null);
    this.getTransactionHistory();
    }

}

