import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IPromotionBanner, linkedFeatureResponse } from '../promotion.models';
import { PromotionService } from '../promotion.service';
import { catchError, forkJoin, of } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-banner-details',
    templateUrl: './banner-details.component.html',
    styleUrls: ['./banner-details.component.scss'],
    standalone: false
})
export class BannerDetailsComponent implements OnInit {
  bannerDetails: IPromotionBanner | null = null;
  bannerImage: any = null;
  linkedFeatures!: linkedFeatureResponse[];
  schedulingDropdown: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private bannerService: PromotionService,
    private route: Router,
    private alertService: AlertService,
    private sanitizer: DomSanitizer,
    private datePipe: DatePipe,
  ) { }

  ngOnInit(): void {
    this.getDropDowns();
    const userName = this.activatedRoute?.snapshot?.params['id']
    if (userName) {
      this.getBannerInfo(userName);
    }
    else {
      this.alertService.showErrorMessage();
      this.route.navigate(['/admin/promotion-banner']);
    }
  }

  getDropDowns() {
    forkJoin({
      scheduleTypeResponse: this.bannerService.getScheduleTypeList().pipe(catchError(error => of(error))),
      linkedFeatureResponse: this.bannerService.getlinkedFeatureTypeDropDown().pipe(catchError(error => of(error)))
    }).subscribe({
      next: (res: any) => {
        this.linkedFeatures = [...res?.linkedFeatureResponse.data ?? []];
        this.schedulingDropdown = res?.scheduleTypeResponse.data;
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        this.route.navigateByUrl("/admin/promotion-banner");
      }
    })
  }

  getlinkedFeatureLabel(Code: any) {
    return this.linkedFeatures.find(item => item.featureCode === Code)?.featureName ?? "Unknown";
  }

  getBannerInfo(id: string) {
    this.bannerService.details(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bannerDetails = res.data;
          this.getImageFromBase64(this.bannerDetails?.bannerImage!);
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          this.route.navigate(['/admin/promotion-banner']);
        }

      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        this.route.navigate(['/admin/promotion-banner']);
      }
    })

  }

  getImageFromBase64(base64Url: string) {
    if (!base64Url) {
      return;
    }
    this.bannerImage = this.sanitizer.bypassSecurityTrustResourceUrl(
      `data:image/png;base64, ${base64Url}`
    );
  }

  convertTo12HourFormat(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) return '';

    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd hh:mm:ss a');
    return formattedDate ?? '';
  }

  getScheduleTypeName(data: any) {
    return this.schedulingDropdown.find((value: any) => value.scheduleTypeCode === data)?.scheduleTypeName
  }

  formatFrequencyDays(frequencyDays: string[]): string {
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const mappedDays: string[] = [];
  
    frequencyDays.forEach(day => {
      const index = Number(day) - 1;
      if (index >= 0 && index < 7) {
        mappedDays.push(daysOfWeek[index]);
      }
    });
  
    return `${mappedDays.join(', ')}`;
  }
}
