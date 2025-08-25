import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { EmoneyService } from '../emoney.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-emoney-form',
  templateUrl: './emoney-form.component.html',
  styleUrls: ['./emoney-form.component.scss'],
})
export class EmoneyFormComponent implements OnInit {
  emoneyDetails: any;
  reqId: any;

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

  getStatusClass(status: number): string {
    switch (status) {
      case 1:
        return 'text-green-600 font-semibold';
      case 2:
        return 'text-yellow-600 font-semibold';
      case 3:
        return 'text-red-600 font-semibold';
      default:
        return 'text-gray-600';
    }
  }

  getStatusText(status: number): string {
    switch (status) {
      case 1:
        return 'Active';
      case 2:
        return 'Pending';
      case 3:
        return 'Rejected';
      default:
        return 'Unknown';
    }
  }

  goBack(): void {
    this.location.back();
  }
}
