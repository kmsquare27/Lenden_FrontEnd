import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { PraListBaseService } from '../pra-list-base.service';
import { PRA_LIST_CONFIGS } from '../pra.model';
import { PraListBaseComponent } from '../shared/pra-list-base/pra-list-base.component';

@Component({
  selector: 'app-pending-list',
  templateUrl: '../shared/pra-list-base/pra-list-base.component.html',
  styleUrls: ['../shared/pra-list-base/pra-list-base.component.scss'],
  standalone: false,
})
export class PendingListComponent extends PraListBaseComponent {
  constructor(
    protected override PRAListBaseService: PraListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(PRAListBaseService, alertService, commonService, router);
    this.config = PRA_LIST_CONFIGS['pending'];
  }
}
