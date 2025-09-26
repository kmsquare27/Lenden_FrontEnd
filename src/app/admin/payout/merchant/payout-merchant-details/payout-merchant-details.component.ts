import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { PayoutService } from '../../payout.service';

@Component({
    selector: 'app-payout-merchant-details',
    templateUrl: './payout-merchant-details.component.html',
    styleUrls: ['./payout-merchant-details.component.scss'],
    standalone: false
})
export class PayoutMerchantDetailsComponent {
  id: any;
  details: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private payoutService: PayoutService
  ) { }

  ngOnInit(): void {
    this.getDetails();
  }

  getDetails() {
    this.id = this.activatedRoute.snapshot.params['id'];
    this.payoutService.findMerchant(this.id)
      .subscribe({
        next: (res: any) => {
          this.details = res.body.data;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }
}
