import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-merchant-charge-config',
  templateUrl: './merchant-charge-config.component.html',
  styleUrls: ['./merchant-charge-config.component.scss'],
})
export class MerchantChargeConfigComponent implements OnInit {
  merchantPhone: string = '';
  businessName: string = '';
  organizationName: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.merchantPhone = params['mobile'];
    });

    this.route.queryParams.subscribe((params) => {
      this.businessName = params['businessName'] || '';
      this.organizationName = params['organizationName'] || '';
    });
  }
}
