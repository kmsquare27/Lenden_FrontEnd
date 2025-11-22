import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { OfferService } from '../offer.service';

@Component({
    selector: 'app-offer-details',
    templateUrl: './offer-details.component.html',
    styleUrls: ['./offer-details.component.scss'],
    standalone: false
})
export class OfferDetailsComponent implements OnInit {

  offerDetails: any;
  offerCode: any;
  offerKeys: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected alertService: AlertService,
    protected offerService: OfferService
  ) { }

  ngOnInit(): void {
    this.getDetails();
  }

  getDetails() {
    this.offerCode = this.activatedRoute.snapshot.params['code'];
    this.offerService.find(this.offerCode)
      .subscribe({
        next: (res: any) => {
          this.offerDetails = res.body.data;
          this.offerKeys = Object.keys(this.offerDetails)
          console.log(this.offerDetails);
          
        },
        error: (err: any) => console.error(err),
      });

  }
}
