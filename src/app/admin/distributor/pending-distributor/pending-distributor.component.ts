import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { DISTRIBUTOR_LIST_CONFIGS } from '../distributor.model';
import { DistributorListBaseComponent } from '../shared/distributor-list-base/distributor-list-base.component';
import { DistributorListBaseService } from '../shared/distributor-list-base/distributor-list-base.service';

@Component({
  selector: 'app-pending-distributor',
  templateUrl: '../shared/distributor-list-base/distributor-list-base.component.html',
  styleUrls: ['../shared/distributor-list-base/distributor-list-base.component.scss'],
  standalone: false,
})
export class PendingDistributorComponent extends DistributorListBaseComponent {
  constructor(
    protected override distributorListService: DistributorListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(distributorListService, alertService, commonService, router);
    this.config = DISTRIBUTOR_LIST_CONFIGS['pending'];
  }
}
