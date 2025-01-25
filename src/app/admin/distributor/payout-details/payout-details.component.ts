import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-payout-details',
  templateUrl: './payout-details.component.html',
  styleUrls: ['./payout-details.component.scss'],
})
export class PayoutDetailsComponent {
  selectedRequest: any;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.selectedRequest = history.state.selectedRequest;
    console.log(this.selectedRequest);
  }
}
