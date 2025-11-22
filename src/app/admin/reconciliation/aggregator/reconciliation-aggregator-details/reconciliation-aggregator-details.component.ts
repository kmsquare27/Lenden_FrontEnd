import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReconciliationService } from '../../reconciliation.service';

@Component({
    selector: 'app-reconciliation-aggregator-details',
    templateUrl: './reconciliation-aggregator-details.component.html',
    styleUrls: ['./reconciliation-aggregator-details.component.scss'],
    standalone: false
})
export class ReconciliationAggregatorDetailsComponent {
  id: any;
  details: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private reconciliationService: ReconciliationService
  ) { }

  ngOnInit(): void {
    this.getDetails();
  }

  getDetails() {
    this.id = this.activatedRoute.snapshot.params['id'];
    this.reconciliationService.findMerchant(this.id)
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
