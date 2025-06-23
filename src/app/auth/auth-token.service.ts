import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie';
import { LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApplicationConfigService } from '../core/config/application-config.service';
import { AlertService } from '../shared/services/alert.service';
import { Login } from './login/login.model';
import { State } from './login/state.model';

type JwtToken = {
  token: string;
};

@Injectable({ providedIn: 'root' })
export class AuthTokenService {
  constructor(
    private http: HttpClient,
    private alertService: AlertService,
    private cookieService: CookieService,
    private localStorageService: LocalStorageService,
    private sessionStorageService: SessionStorageService,
    private applicationConfigService: ApplicationConfigService,
    private router: Router
  ) {}

  getToken(): { token: string; refreshToken: string } {
    const tokenInLocalStorage: string | null =
      this.localStorageService.retrieve('authtoken');
    const tokenInSessionStorage: string | null =
      this.sessionStorageService.retrieve('authtoken');
    const tokenCookieStorage: string | null | any =
      this.cookieService.get('authtoken');
    const refreshTokenInLocalStorage: string | null =
      this.localStorageService.retrieve('refreshToken');
    const refreshTokenInSessionStorage: string | null =
      this.sessionStorageService.retrieve('refreshToken');
    const refreshTokenCookieStorage: string | null | any =
      this.cookieService.get('refreshToken');
    return {
      token:
        tokenInLocalStorage ??
        tokenInSessionStorage ??
        tokenCookieStorage ??
        '',
      refreshToken:
        refreshTokenInLocalStorage ??
        refreshTokenInSessionStorage ??
        refreshTokenCookieStorage ??
        '',
    };
  }

  login(credentials: Login): Observable<any> {
    return this.http
      .post<any>(
        this.applicationConfigService.getEndpointFor('admin/token'),
        credentials
      )
      .pipe(
        map((response) => {
          if (response.authUrl && response.data.twoFactorAuthEnabled) {
            this.storeState(
              response.data.state,
              response.data.token,
              credentials.userIdentity,
              credentials.rememberMe
            );
            window.location.href = response.authUrl;
          } else if (response.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              response.responseMessage,
              response.responseCode
            );
          } else {
            this.authenticateSuccess(
              response.data.token,
              response.data.refreshToken,
              credentials.rememberMe
            );
            if (response.data.accountStatus !== 1) {
              this.alertService.showCommonAlertMessage(
                response.data.accountStatusMessage,
                response.responseCode
              );
            }
          }
        })
      );
  }

  logout(): Observable<void> {
    return new Observable((observer) => {
      this.localStorageService.clear();
      this.sessionStorageService.clear();
      this.cookieService.removeAll();
      this.router.navigate(['/auth/login']);
      observer.complete();
    });
  }

  public authenticateSuccess(
    token: string,
    refreshToken: string,
    rememberMe?: boolean
  ): void {
    if (rememberMe) {
      this.localStorageService.store('authtoken', token);
      this.localStorageService.store('refreshToken', refreshToken);
      this.sessionStorageService.clear('authtoken');
      this.cookieService.remove('authtoken');
    } else {
      this.sessionStorageService.store('authtoken', token);
      this.localStorageService.clear('authtoken');
      this.localStorageService.clear('refreshToken');
      this.cookieService.put('authtoken', token);
      this.cookieService.put('refreshToken', refreshToken);
    }
  }

  private storeState(
    state: string,
    token: string,
    userIdentity: string,
    rememberMe?: boolean
  ) {
    if (state) {
      let stateModel: State = {
        token: token,
        rememberMe: rememberMe,
        userIdentity: userIdentity,
      };
      this.localStorageService.store(state, stateModel);
    }
  }
}
