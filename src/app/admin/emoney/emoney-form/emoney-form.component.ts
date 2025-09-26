import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { EmoneyService } from '../emoney.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EMONEY_STATUS, EMONEY_STATUS_STYLE } from '../../../shared/common/common.constant';

@Component({
    selector: 'app-emoney-form',
    templateUrl: './emoney-form.component.html',
    styleUrls: ['./emoney-form.component.scss'],
    standalone: false
})
export class EmoneyFormComponent implements OnInit {
  emoneyDetails: any;
  reqId: any;
  emoneyStatus = EMONEY_STATUS;
  constructor(
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private alertService: AlertService,
    private emoneyService: EmoneyService
  ) {}

  ngOnInit(): void {
    this.reqId = this.activatedRoute.snapshot.params['id'] ?? null;
    if (this.reqId) {
      this.getDetails(this.reqId);
    }
  }

  getDetails(id: any) {
    this.emoneyService.find(id).subscribe({
      next: (res: any) => {
        this.emoneyDetails = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  isImage(fileType: string): boolean {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    const extension = fileType.toLowerCase().split('.').pop();
    return imageExtensions.includes(extension || '');
  }


 getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
  }

  goBack(): void {
    this.location.back();
  }
}
