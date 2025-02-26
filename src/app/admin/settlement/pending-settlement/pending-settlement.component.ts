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
      this.settlementService
        .getTransactionByReference(transactionRef)
        .subscribe({
          next: (response) => {
            console.log(response);
            this.alertService.showResponseAlert(
              response.responseCode,
              response.responseMessage
            );
          },
          error: (error) => {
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
}
