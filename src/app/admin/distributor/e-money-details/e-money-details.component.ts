import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-e-money-details',
  templateUrl: './e-money-details.component.html',
  styleUrls: ['./e-money-details.component.scss'],
})
export class EMoneyDetailsComponent {
  selectedRequest: any;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.selectedRequest = history.state.selectedRequest;
    console.log(this.selectedRequest);
  }
}
