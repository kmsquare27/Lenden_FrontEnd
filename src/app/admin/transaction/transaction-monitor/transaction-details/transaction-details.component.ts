import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { ITransaction } from '../transaction-monitor.models';
import { TransactionService } from '../transaction.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';


@Component({
    selector: 'app-transaction-details',
    templateUrl: './transaction-details.component.html',
    styleUrls: ['./transaction-details.component.scss'],
    standalone: false
})
export class TransactionDetailsComponent implements OnInit {
  transactionDetails: ITransaction | any;
  isResolving: boolean = false;
  displayData: any;
  remarksDetails: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private transactionService: TransactionService,
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getDetails(id);
    }
  }

  getDetails(id: string) {
    this.transactionService.getTransactionDetails(id).subscribe({
      next: (res: any) => {
        console.log(res);

        this.transactionDetails = res.data;
      },
      error: (err: any) => {},
    });
  }

   goBack() {
    this.location.back();
  }
}
