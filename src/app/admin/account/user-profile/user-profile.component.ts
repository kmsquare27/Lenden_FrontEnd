import { Component, OnInit } from '@angular/core';
import { Account } from 'src/app/auth/account.model';
import { AccountService } from 'src/app/auth/account.service';

@Component({
    selector: 'app-user-profile',
    templateUrl: './user-profile.component.html',
    styleUrls: ['./user-profile.component.scss'],
    standalone: false
})
export class UserProfileComponent implements OnInit {
  account: Account | any;

  constructor(private accountService: AccountService) {}

  ngOnInit() {
    this.getProfile();
  }

  getProfile() {
    this.accountService.fetch().subscribe({
      next: (res: any) => {
        if (res.data !== null) {
          this.account = res.data;
        }
      },
    });
  }
}
