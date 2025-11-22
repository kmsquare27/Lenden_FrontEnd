import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IAppSettingDetails } from '../app-settings.models';
import { AppsettingsService } from '../appsettings.service';

@Component({
    selector: 'app-settings-details',
    templateUrl: './settings-details.component.html',
    styleUrls: ['./settings-details.component.scss'],
    standalone: false
})
export class SettingsDetailsComponent implements OnInit {
  settingsDetails: IAppSettingDetails | null = null;
  serviceType: any;

  constructor(private activatedRoute: ActivatedRoute, private appSettingService: AppsettingsService,
    private route: Router, private alertService: AlertService) { }

  ngOnInit(): void {
    this.serviceType = this.activatedRoute?.snapshot?.queryParams['service'];
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getSettingsDetails(id);
    }
    else {
      this.route.navigate(['/admin', 'app-settings'])
    }
  }

  getSettingsDetails(code: any) {
    this.appSettingService.getSettingsDetails(code, this.serviceType).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.settingsDetails = res.data;
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          this.route.navigate(['/admin', 'app-settings'])
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        this.route.navigate(['/admin', 'app-settings'])
      }
    })
  }
}
