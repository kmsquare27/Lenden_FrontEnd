import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { UserManagementService } from '../user-management.service';
import { AdminUser } from '../user.model';

@Component({
    selector: 'app-user-details',
    templateUrl: './user-details.component.html',
    styleUrls: ['./user-details.component.scss'],
    standalone: false
})
export class UserDetailsComponent implements OnInit {
  userInfo: AdminUser | any = null;
  userImageUrl: string = '';

  constructor(
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private userService: UserManagementService,
    private alertService: AlertService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const userName = this.activatedRoute?.snapshot?.params['id'];
    if (userName) {
      this.getUserInfo(userName);
    }
  }

  getUserInfo(username: string) {
    this.userService.getUserInformation(username).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.userInfo = res.data;
          // Convert imageUrl to full URL if it exists
          if (this.userInfo?.imageUrl) {
            try {
              this.userImageUrl = this.commonService.getImageUrl(
                this.userInfo.imageUrl
              );
              console.log('User image URL:', {
                original: this.userInfo.imageUrl,
                fullUrl: this.userImageUrl,
                userInfo: this.userInfo,
              });
            } catch (error) {
              console.error('Error converting image URL:', error);
              this.userImageUrl = '';
            }
          } else {
            console.log('No image URL found for user:', this.userInfo);
            this.userImageUrl = '';
          }
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
          this.route.navigate(['/admin/users']);
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.route.navigate(['/admin/users']);
      },
    });
  }

  onImageError(): void {
    console.warn('Failed to load user image, showing placeholder');
    this.userImageUrl = '';
  }
}
