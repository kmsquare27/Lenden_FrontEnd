import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { DSR_LIST_CONFIGS } from '../dsr.model';
import { DsrListBaseComponent } from '../shared/dsr-list-base/dsr-list-base.component';
import { DsrListBaseService } from '../shared/dsr-list-base/dsr-list-base.service';

@Component({
  selector: 'app-approved-dsr-list',
  templateUrl: '../shared/dsr-list-base/dsr-list-base.component.html',
  styleUrls: ['../shared/dsr-list-base/dsr-list-base.component.scss'],
  standalone: false,
})
export class ApprovedDsrListComponent extends DsrListBaseComponent {
  constructor(
    protected override dsrListService: DsrListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(dsrListService, alertService, commonService, router);
    this.config = DSR_LIST_CONFIGS['approved'];
  }
}
