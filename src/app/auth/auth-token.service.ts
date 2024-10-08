import { data } from './../admin/cbs-report/trail-balance/trail-balance-form/trail-balance-form.component';
import { state } from '@angular/animations';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { ApplicationConfigService } from '../core/config/application-config.service';
import { Login } from './login/login.model';
import { AlertService } from '../shared/services/alert.service';
import { CookieService } from 'ngx-cookie';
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

  ) {}

  getToken(): string {
    const tokenInLocalStorage: string | null = this.localStorageService.retrieve('authtoken');
    const tokenInSessionStorage: string | null = this.sessionStorageService.retrieve('authtoken');
    const tokenCookieStorage: string | null | any = this.cookieService.get('authtoken');
    return tokenInLocalStorage ?? tokenInSessionStorage ?? tokenCookieStorage ?? '';
  }

  login(credentials: Login): Observable<any> {
    return this.http
      .post<any>(this.applicationConfigService.getEndpointFor('admin/token'), credentials)
      .pipe(map(response => {
        if(response.authUrl && response.data.twoFactorAuthEnabled){
          this.storeState(response.data.state, response.data.token,  credentials.userIdentity,credentials.rememberMe);
          window.location.href = response.authUrl;
        }
        else if (response.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(response.responseMessage, response.responseCode);
        }
        else{
          this.authenticateSuccess(response.data.token, credentials.rememberMe);
        }
      }));
  }

  logout(): Observable<void> {
    return new Observable(observer => {
      this.localStorageService.clear('authtoken');
      this.sessionStorageService.clear('authtoken');
      this.cookieService.remove('authtoken');
      observer.complete();
    });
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

  private storeState(state:string, token: string,  userIdentity: string, rememberMe?: boolean ){
    if(state){
      let stateModel:State = {
        token: token,
        rememberMe: rememberMe,
        userIdentity: userIdentity

      };
      this.localStorageService.store(state, stateModel);
    }

  }
}
