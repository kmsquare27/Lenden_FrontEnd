import { Component } from '@angular/core';
import { SettlementService } from '../settlement.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-refundable',
    templateUrl: './refundable.component.html',
    styleUrls: ['./refundable.component.scss'],
    standalone: false
})
export class RefundableComponent {
  refundableTransactions: any;
  searchForm: FormGroup;
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;

  constructor(
    private settlementService: SettlementService,
    private fb: FormBuilder,
    private alertService: AlertService
  ) {
    this.searchForm = this.fb.group({
      transactionRefNo: [''],
    });
  }
  ngOnInit(): void {
    this.fetchRefundableTransactions();
  }

  fetchRefundableTransactions(): void {
    const { transactionRefNo } = this.searchForm.value || '';

    this.settlementService
      .getRefundableTransactions(
        transactionRefNo,
        this.currentPage,
        this.pageSize
      )
      .subscribe({
        next: (response) => {
          this.refundableTransactions = response;
          this.totalPages = response.data.totalPages;
          this.totalElements = response.data.totalElements;
        },
        error: (error) => {
          console.error('Error fetching transactions:', error);
          this.alertService.showErrorMessage(
            'Failed to set password restriction.',
            'ERROR'
          );
        },
      });
  }

  onPageChange(event: any): void {
    this.currentPage = event.page;
    this.pageSize = event.rows;
    this.fetchRefundableTransactions();
  }

  resetSearch(): void {
    this.searchForm.reset();
    this.fetchRefundableTransactions();
  }
  onProcess(transactionRefNo: string): void {
    console.log('Processing transaction with RefNo:', transactionRefNo);

    this.settlementService.refundProcess(transactionRefNo).subscribe(
      (response) => {
        this.alertService.showResponseAlert(
          response.responseCode,
          response.responseMessage
        );
        setTimeout(() => {
          this.fetchRefundableTransactions();
        }, 2000);
      },
      (error) => {
        console.error('Error processing refund:', error);
        this.alertService.showErrorMessage('Failed to Refund.', 'ERROR');
      }
    );
  }
}
