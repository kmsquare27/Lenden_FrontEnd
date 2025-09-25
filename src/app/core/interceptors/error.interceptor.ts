import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, throwError, EMPTY } from 'rxjs';
import { AuthService } from 'src/app/auth/auth.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LoadingService } from '../services/loading.service';
import { LOGOUT_ERROR_CODES } from 'src/app/shared/common/common.constant';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private isLoggingOut = false;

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
      catchError((error: HttpErrorResponse) => {
        // Always stop loading spinner on error
        this.loadingService.idle();

        // Handle different error scenarios
        this.handleError(error, request);

        // For 5xx errors, cancel subsequent API calls by returning EMPTY
        if (this.is5xxError(error.status)) {
          return EMPTY;
        }

        // For other errors, propagate the error
        return throwError(() => error);
      })
    );
  }

  private handleError(
    error: HttpErrorResponse,
    request: HttpRequest<unknown>
  ): void {
    const { status, error: errorBody } = error;

    switch (status) {
      case 400:
        this.handle400Error(errorBody);
        break;
      case 401:
        this.handle401Error(errorBody);
        break;
      case 403:
        this.handle403Error();
        break;
      case 404:
        this.handle404Error();
        break;
      case 500:
      case 502:
      case 503:
      case 504:
        this.handle5xxError(status);
        break;
      default:
        this.handleUnknownError(status);
        break;
    }
  }

  private handle400Error(errorBody: any): void {
    const message =
      errorBody?.responseMessage || errorBody?.message || 'Bad Request';
    this.alertService.showErrorMessage(message, 'Bad Request');
  }

  private handle401Error(errorBody: any): void {
    // Check if this is a logout-worthy error
    if (
      errorBody &&
      errorBody.responseCode &&
      LOGOUT_ERROR_CODES.includes(errorBody.responseCode)
    ) {
      this.handleLogout();
    } else {
      this.alertService.showErrorMessage('Unauthorized access', 'Unauthorized');
    }
  }

  private handle403Error(): void {
    // Always logout on 403 - user is authenticated but not authorized
    this.handleLogout();
  }

  private handle404Error(): void {
    this.alertService.showErrorMessage(
      'The requested resource was not found',
      'Not Found'
    );
  }

  private handle5xxError(status: number): void {
    const messages: { [key: number]: { message: string; title: string } } = {
      500: {
        message: 'Internal server error. Please try again later.',
        title: 'Server Error',
      },
      502: {
        message: 'Bad gateway. Service is temporarily unavailable.',
        title: 'Service Unavailable',
      },
      503: {
        message: 'Service temporarily unavailable. Please try again later.',
        title: 'Service Unavailable',
      },
      504: {
        message: 'Gateway timeout. Please try again later.',
        title: 'Timeout Error',
      },
    };

    const errorInfo = messages[status] || {
      message: 'Server error occurred. Please try again later.',
      title: 'Server Error',
    };

    this.alertService.showErrorMessage(errorInfo.message, errorInfo.title);
  }

  private handleUnknownError(status: number): void {
    if (status >= 400) {
      this.alertService.showErrorMessage(
        'An unexpected error occurred',
        'Error'
      );
    }
  }

  private handleLogout(): void {
    if (this.isLoggingOut) {
      return;
    }

    this.isLoggingOut = true;

    this.authService.logout().subscribe({
      complete: () => {
        this.isLoggingOut = false;
      },
      error: () => {
        this.authService.clearSession();
        this.router.navigate(['/auth/login']);
      },
    });
  }

  private is5xxError(status: number): boolean {
    return status >= 500 && status < 600;
  }
}
