import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { UserManagementService } from '../user-management.service';
import { AdminUser } from '../user.model';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss']
})
export class UserDetailsComponent implements OnInit {
  userInfo: AdminUser | any = null;
  constructor(private activatedRoute: ActivatedRoute, private route: Router, private userService: UserManagementService, private alertService: AlertService) { }

  ngOnInit(): void {
    const userName = this.activatedRoute?.snapshot?.params['id']
    if (userName) {
      this.getUserInfo(userName);
    }
  }

  getUserInfo(username: string) {
    this.userService.getUserInformation(username).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.userInfo = res.data;
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          this.route.navigate(['/admin/users']);
        }

      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        this.route.navigate(['/admin/users']);
      }
    })
  }

}
