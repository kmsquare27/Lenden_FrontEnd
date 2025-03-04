import { Component } from '@angular/core';
import { SettlementService } from '../settlement.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-pending-settlement',
  templateUrl: './pending-settlement.component.html',
  styleUrls: ['./pending-settlement.component.scss'],
})
export class PendingSettlementComponent {
  searchForm: FormGroup;
  transactionDetail: any;
  searchAttempted = false;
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
      this.settlementService.processTransaction(transactionRef).subscribe({
        next: (response) => {
          console.log(response);
          this.alertService.showResponseAlert(
            response.responseCode,
            response.responseMessage
          );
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
