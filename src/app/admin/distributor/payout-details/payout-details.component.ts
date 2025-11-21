import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
  selector: 'app-payout-details',
  templateUrl: './payout-details.component.html',
  styleUrls: ['./payout-details.component.scss'],
  standalone: false,
})
export class PayoutDetailsComponent implements OnInit {
  selectedRequest: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.selectedRequest = history.state.selectedRequest;
  }
}
