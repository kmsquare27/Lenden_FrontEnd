import { Subject } from 'rxjs';
import { UnSanctionService } from './../un-sanction.service';
import { Component } from '@angular/core';
import { IUNSanctionedUser } from '../un-sanction.model';
import { Location } from '@angular/common';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-un-sanction-form',
  templateUrl: './un-sanction-form.component.html',
  styleUrls: ['./un-sanction-form.component.scss'],
})
export class UnSanctionFormComponent {
  unsanction: IUNSanctionedUser = {
    nid: '',
    phoneNumber: '',
    unscrStartDate: new Date(),
    unscrEndDate: new Date(),
    status: false,
  };

  constructor(
    private unSanctionService: UnSanctionService,
    private location: Location,
    private alertService: AlertService
  ) {}

  saveFormData(): void {
    this.unSanctionService.saveUnSanctionInfo(this.unsanction).subscribe({
      next: (res) => {
        if (res.responseCode.startsWith('S')) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.location.back();
        } else {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
}
