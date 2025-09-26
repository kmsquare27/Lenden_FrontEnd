import { Component } from '@angular/core';
import { AppsettingsService } from '../appsettings.service';

@Component({
    selector: 'app-appsettings-home',
    templateUrl: './appsettings-home.component.html',
    styleUrls: ['./appsettings-home.component.scss'],
    standalone: false
})
export class AppsettingsHomeComponent {
  serviceList: any[] = [];

  constructor(private appsettingService: AppsettingsService) {}

  ngOnInit(): void {
    this.getServiceList();
  }

  getServiceList() {
    this.appsettingService.appSettingsServices().subscribe({
      next: (res: any) => {
        this.serviceList = res.data;
      },
      error: (err: any) => {},
    });
  }
}
