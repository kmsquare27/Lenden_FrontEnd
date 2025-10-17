import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie';
import { LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { BehaviorSubject, mergeMap, Observable, ReplaySubject } from 'rxjs';
import { AdminUser } from '../admin/user/user.model';
import { ApplicationConfigService } from '../core/config/application-config.service';
import { Account } from './account.model';
import { AccountService } from './account.service';
import { AuthTokenService } from './auth-token.service';
import { IAuthenticatedUserInfo } from './auth.model';
import { Login } from './login/login.model';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSource = new ReplaySubject<AdminUser | null>(1);
  currentUser$ = this.currentUserSource.asObservable();

  private currentUserSourceForSignatory = new BehaviorSubject<
    IAuthenticatedUserInfo | any
  >(null);
  currentUserForSignatory$ = this.currentUserSourceForSignatory.asObservable();
  private resourceUrl = '';

  constructor(
    private http: HttpClient,
    private appConfigService: ApplicationConfigService,
    private router: Router,
    private accountService: AccountService,
    private authTokenService: AuthTokenService,
    private localStorageService: LocalStorageService,
    private sessionStorageService: SessionStorageService,
    private cookieService: CookieService
  ) {
    this.currentUserSourceForSignatory.next(
      JSON.parse(localStorage.getItem('userInfo')!)
    );
    this.resourceUrl = this.appConfigService.getEndpointFor(
      'merchant-bulk-disbursement'
    );
  }

  login(credentials: Login): Observable<Account | null> {
    return this.authTokenService
      .login(credentials)
      .pipe(mergeMap(() => this.accountService.identity(true)));
  }

  logout(): Observable<void> {
    return new Observable((observer) => {
      this.clearSession();
      this.router.navigate(['/auth/login']);
      observer.complete();
    });
  }

  clearSession(): void {
    localStorage.removeItem('userAssignedMenus');
    this.accountService.authenticate(null);
    this.localStorageService.clear();
    this.sessionStorageService.clear();
    this.cookieService.removeAll();
  }

  // logout(): void {
  //   this.callLogout().subscribe({
  //     next: () => {
  //       console.log('User logged out from API');
  //       this.authTokenService.logout().subscribe({
  //         complete: () => {
  //           localStorage.removeItem('userAssignedMenus');
  //           this.accountService.authenticate(null);
  //           this.router.navigate(['/auth/login']);
  //         },
  //       });
  //     },
  //     error: (error) => {
  //       console.error('Logout API error:', error);

  //       this.authTokenService.logout().subscribe({
  //         complete: () => {
  //           localStorage.removeItem('userAssignedMenus');
  //           this.accountService.authenticate(null);
  //           this.router.navigate(['/auth/login']);
  //         },
  //       });
  //     },
  //   });
  // }

  callLogout(): Observable<any> {
    const resourceUrl =
      this.appConfigService.getEndpointFor(`user/user/logout`);
    console.log('RESOURCE', resourceUrl);
    return this.http.get(resourceUrl);
  }

  // For Signaroty-Hierarchy
  getAuthenticatedUserInfo() {
    return this.http.get(`${this.resourceUrl}/user/details`);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  get getLoggedInuserInfo(): IAuthenticatedUserInfo {
    return this.currentUserSourceForSignatory.value!;
  }

  get getLoggedInUserInfo() {
    return this.currentUserSourceForSignatory.value!;
  }

  hasPermission(permission: number[] | null) {
    console.log(this.getLoggedInuserInfo);

    if (this.getLoggedInuserInfo.role === 1001) {
      return true;
    } else {
      return permission?.includes(this.getLoggedInuserInfo?.userLevel);
    }
  }
}
