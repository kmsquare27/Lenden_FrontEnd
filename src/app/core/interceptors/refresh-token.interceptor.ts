import {
  HttpClient,
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthTokenService } from '../../auth/auth-token.service';
import { ApplicationConfigService } from '../config/application-config.service';

@Injectable()
export class RefreshTokenInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(
    null
  );

  constructor(
    private authTokenService: AuthTokenService,
    private applicationConfigService: ApplicationConfigService,
    private http: HttpClient
  ) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error) => {
        if (error instanceof HttpErrorResponse) {
          const logoutErrorCodes = [
            'ER10000', // Session timeout
            'GE1000', // SESSION_TIMEOUT
            'GE1001', // SESSION_TIMEOUT_IN_REDIS
            'GE1002', // TOKEN_MISS_MATCH_IN_REDIS
            'GE1003', // AUTH_HEADER_MISSING
            'GE1004', // AUTH_HEADER_MISS_MATCH
            'GE1005', // INVALID_AUTH_TOKEN
            'GE4001', // UNAUTHORIZED_RESOURCE_ACCESS
            'GE4022', // GATEWAY_ERROR
          ];

          if (
            error.status === 401 &&
            error.error &&
            error.error.responseCode &&
            logoutErrorCodes.includes(error.error.responseCode)
          ) {
            this.authTokenService.logout().subscribe();
            return throwError(() => error);
          }

          if (
            error.status === 401 ||
            (error.error && error.error.responseCode === 'GEXP1011')
          ) {
            return this.handle401Error(request, next);
          }

          // Check if error is 403 or responseCode starts with 'E'
          if (
            error.status === 403 ||
            (error.error && error.error.responseCode?.startsWith('E'))
          ) {
            this.authTokenService.logout().subscribe();
            return throwError(() => error);
          }
        }
        return throwError(() => error);
      })
    );
  }

  private handle401Error(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      const tokens = this.authTokenService.getToken();

      if (tokens.refreshToken) {
        return this.http
          .post<any>(
            this.applicationConfigService.getEndpointFor('admin/refresh-token'),
            { refreshToken: tokens.refreshToken }
          )
          .pipe(
            switchMap((response) => {
              this.isRefreshing = false;

              if (response.responseCode === 'S100000') {
                this.authTokenService.authenticateSuccess(
                  response.data.token,
                  response.data.refreshToken,
                  true // Store in localStorage
                );
                this.refreshTokenSubject.next(response.data.token);

                // Clone the request and add the new token
                const clonedRequest = request.clone({
                  setHeaders: {
                    Authorization: `Bearer ${response.data.token}`,
                  },
                });
                return next.handle(clonedRequest);
              }

              // If refresh token fails, logout
              this.authTokenService.logout().subscribe();
              return throwError(() => new Error('Token refresh failed'));
            }),
            catchError((err) => {
              this.isRefreshing = false;
              this.authTokenService.logout().subscribe();
              return throwError(() => err);
            })
          );
      }
    }

    return this.refreshTokenSubject.pipe(
      filter((token) => token !== null),
      take(1),
      switchMap((token) => {
        const clonedRequest = request.clone({
          setHeaders: { Authorization: `Bearer ${token}` },
        });
        return next.handle(clonedRequest);
      })
    );
  }
}
