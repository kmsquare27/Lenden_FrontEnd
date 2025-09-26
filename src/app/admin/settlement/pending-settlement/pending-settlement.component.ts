import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { SettlementService } from '../settlement.service';
import moment from 'moment';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
@Component({
    selector: 'app-pending-settlement',
    templateUrl: './pending-settlement.component.html',
    styleUrls: ['./pending-settlement.component.scss'],
    standalone: false
})
export class PendingSettlementComponent {
  searchForm: FormGroup;
  transactionDetail: any;
  searchAttempted = false;
  displayData: any;
  remarksDetails!: string;
  constructor(
    private settlementService: SettlementService,
    private fb: FormBuilder,
    private alertService: AlertService
  ) {
    this.searchForm = this.fb.group({
      transactionRefNo: [''],
    });
  }

  searchTransaction() {
    const transactionRef = this.searchForm.get('transactionRefNo')?.value;

    if (transactionRef) {
      this.searchAttempted = true;
      this.settlementService
        .getTransactionByReference(transactionRef)
        .subscribe({
          next: (response) => {
            console.log(response);
            this.transactionDetail = response.data; // Store the transaction details
            this.alertService.showResponseAlert(
              response.responseCode,
              response.responseMessage
            );
          },
          error: (error) => {
            this.transactionDetail = null;
            this.alertService.showErrorMessage(
              'Not found for given Transaction Re.No.',
              'ERROR'
            );
          },
        });
    } else {
      this.alertService.showErrorMessage(
        'Not found for given Transaction Re.No.',
        'ERROR'
      );
    }
  }
  processTransaction() {
    const transactionRef = this.transactionDetail?.transactionRefNo;

    if (transactionRef) {
      this.displayData = {
        transactionRefNo: transactionRef,
        transactionAmount: this.transactionDetail?.transactionAmount,
        transactionDate: this.transactionDetail?.transactionDate
          ? moment(this.transactionDetail.transactionDate).format(
              'DD MMM YYYY, hh:mm a'
            )
          : '',
        journalEntryRef: this.transactionDetail?.journalEntryRef,
        requestId: this.transactionDetail?.requestId,
      };
      this.remarksDetails = `Reverse Transaction ${transactionRef} with amount ${this.transactionDetail?.transactionAmount}`;
      // Call the service to process the transaction
      this.settlementService
        .processTransaction({
          data: {
            transactionRefNo: transactionRef,
          },
          displayData: JSON.stringify(this.displayData, null, 2),
          remarksDetails: this.remarksDetails,
        })
        .subscribe({
          next: (res: any) => {
            if (
              res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
            ) {
              this.alertService.showCommonAlertMessage(
                res.body?.responseMessage,
                res.body?.responseCode
              );
              this.searchForm.get('transactionRefNo')?.setValue('');
              this.transactionDetail = null;
              this.searchAttempted = false;
            } else {
              this.alertService.showResponseAlert(
                res.body.responseCode,
                res.body.responseMessage
              );
            }
          },
          error: (error) => {
            this.alertService.showErrorMessage(
              'Error processing transaction',
              'ERROR'
            );
          },
        });
    } else {
      this.alertService.showErrorMessage(
        'Transaction reference number is missing',
        'ERROR'
      );
    }
  }
}
