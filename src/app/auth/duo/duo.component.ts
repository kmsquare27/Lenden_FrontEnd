import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie';
import { LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { State } from '../login/state.model';
import { AccountService } from '../account.service';
import { DynamicMenuService } from 'src/app/admin/dynamic-menu/dynamic-menu.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-duo',
    templateUrl: './duo.component.html',
    styleUrls: ['./duo.component.css'],
    standalone: false
})
export class DuoComponent implements OnInit {
  state: string | any;
  duo_code: string | any;
  constructor(
    private activatedRoute: ActivatedRoute,
    private cookieService: CookieService,
    private localStorageService: LocalStorageService,
    private sessionStorageService: SessionStorageService,
    private accountService: AccountService,
    private router: Router,
    private dynamicMenuService: DynamicMenuService,
    private alertService: AlertService,

  ) {}

  ngOnInit() {
    this.state = this.activatedRoute.snapshot.queryParams['state'];
    this.duo_code = this.activatedRoute.snapshot.queryParams['duo_code'];
    let localState: State | any = this.localStorageService.retrieve(this.state);
    // console.log('localState----------->', localState);

    if (localState) {
      this.authenticateSuccess(localState.token, localState.rememberMe);
      this.accountService.identity(true);
      if (localState.rememberMe) {
        localStorage.setItem('rememberedUsername',localState.userIdentity ?? '');
      } else {
        localStorage.removeItem('rememberedUsername');
      }
      if (!this.router.getCurrentNavigation()) {

        // this.child.getAssignedMenus();
        this.getAssignedMenus()
      }
    } else {
      this.alertService.showCommonAlertMessage(
        '2FA authentication failed. Please try again.',
      )
      this.router.navigate(['/auth/login']);
    }
  }

  private authenticateSuccess(token: string, rememberMe?: boolean): void {
    if (rememberMe) {
      this.localStorageService.store('authtoken', token);
      this.sessionStorageService.clear('authtoken');
      this.cookieService.remove('authtoken');
    } else {
      this.sessionStorageService.store('authtoken', token);
      this.localStorageService.clear('authtoken');
      this.cookieService.put('authtoken', token);
    }
  }

  getAssignedMenus() {
    this.dynamicMenuService.assignedMenus().subscribe({
      next: (res: any) => {
        // console.log(res);
        const menus = res.body.data;
        const sortedMenus = menus.sort((a: any, b: any) => {
          return a.position - b.position;
        });
        const subMenus = sortedMenus[0].subMenus.sort((a: any, b: any) => {
          return a.position - b.position;
        });
        localStorage.setItem('userAssignedMenus', JSON.stringify(sortedMenus));
        this.router.navigate([subMenus[0].menuUrl]);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

}
