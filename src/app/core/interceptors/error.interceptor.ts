import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, throwError } from 'rxjs';
import { AuthService } from 'src/app/auth/auth.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LoadingService } from '../services/loading.service';
import { LOGOUT_ERROR_CODES } from 'src/app/shared/common/common.constant';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  prefixUrl = 'admin/';
  constructor(
    private loadingService: LoadingService,
    private alertService: AlertService,
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error) => {
        this.loadingService.idle();

        if (!this.authService.isAuthenticated()) {
          this.prefixUrl = '';
        }
        // console.log('error', error);

        if (error.status === 403) {
          this.authService.logout();
        } else {
          switch (error?.status) {
            case 400:
              this.alertService.showErrorMessage(
                error?.error?.responseMessage ?? 'Bad Request',
                error.status
              );
              break;
            case 401:
              if (
                error.error &&
                error.error.responseCode &&
                LOGOUT_ERROR_CODES.includes(error.error.responseCode)
              ) {
                this.authService.logout();
              }
              break;
            case 404:
              this.alertService.showErrorMessage('Not found', error.status);
              break;
            case 500:
              this.alertService.showErrorMessage(
                'Some thing wrong in the server',
                error.status
              );
              break;
            case 406:
              this.router.navigate([`${this.prefixUrl}error/${error.status}`]);
              break;
            case 503:
              this.alertService.showErrorMessage(
                'An Unknown Error Occurred',
                error.status
              );
              // this.router.navigate([`${this.prefixUrl}error/${error.status}`]);
              break;
            default:
              this.alertService.showErrorMessage(
                'An Unknown Error Occurred',
                error.status
              );
              break;
          }
        }
        return throwError(() => error);
      })
    );
  }
}
