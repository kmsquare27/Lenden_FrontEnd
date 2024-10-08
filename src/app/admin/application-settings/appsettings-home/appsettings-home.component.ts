import { Component } from '@angular/core';
import { AppsettingsService } from '../appsettings.service';

@Component({
  selector: 'app-appsettings-home',
  templateUrl: './appsettings-home.component.html',
  styleUrls: ['./appsettings-home.component.scss']
})
export class AppsettingsHomeComponent {
  serviceList: any[] = [];

  constructor(
    private appsettingService: AppsettingsService,
    ) { }

  ngOnInit(): void {
    this.getServiceList();
  }

  getServiceList() {
    this.appsettingService.appSettingsServices().subscribe({
      next: (res: any) => {
        console.log(res);

        this.serviceList = res.data;
        console.log(this.serviceList);

      },
      error: (err: any) => {

      }
    })
  }
}
