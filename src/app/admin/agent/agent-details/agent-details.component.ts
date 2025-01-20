import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AgentDetailsService } from './agent-details.service';
import { CommonService } from 'src/app/shared/services/common.service';
@Component({
  selector: 'app-agent-details',
  templateUrl: './agent-details.component.html',
  styleUrls: ['./agent-details.component.scss'],
})
export class AgentDetailsComponent {
  agent: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private agentDetailsService: AgentDetailsService,
    private route: Router,
    private alertService: AlertService,
    private location: Location,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getAgentDetails(mobile);
    }
  }

  getAgentDetails(mobile: any) {
    this.agentDetailsService.getAgentDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.agent = res.body.data;
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.route.navigate(['/admin', 'agent/pending-list']);
      },
    });
  }
  goBack(): void {
    this.location.back();
  }
  getImageUrl(imageData: any) {
    return this.commonService.getImageUrl(imageData);
  }
}
