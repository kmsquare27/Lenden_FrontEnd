import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ResponseCodeEnum } from '../Entity/response.enum';

@Injectable({
  providedIn: 'root',
})
export class AlertService {
  codes: any = {
    S100000: 'OPERATION_IS_SUCCESSFUL',
    E000101: 'RECORD_NOT_FOUND',
    E000102: 'INVALID_REQUEST_DATA',
    E000103: 'SERVICE_UNAVAILABLE',
    E000104: 'UNIQUE_CONSTRAINT_VIOLATION',
    E000105: 'VERIFICATION_FAILED',
    E000106: 'REQUEST_PROCESSING_FAILED',
    E000107: 'INVALID_TRANSACTION_PIN',
    E000108: 'OTP_GENERATION_FAILED',
    E000109: 'INACTIVE_ENTITY',
    E000110: 'TFA_NOT_SUPPORTED',
    E000111: 'INTER_SERVICE_COMMUNICATION_ERROR',
    E000010: 'DB_OPERATION_FAILED',
    E000112: 'BAD_OTP_ATTEMPTS_EXCEEDED',
    E000115: 'EMAIL_ALREADY_IN_USE',
    E000116: 'USERNAME_ALREADY_USED',
    E000117: 'ALREADY_HAVE_ID',
    E000118: 'ALREADY_IN_USE',
    E000119: 'INVALID_PASSWORD_PATTERN',
    E000120I: 'INCORRECT_CURRENT_PASSWORD',
    E000121R: 'Please fill Required field',
    E000122R: 'No Bank Info Found',
    GE4001: 'You are not authorized to access this resource',
  };

  constructor(private messageService: MessageService) {}

  enumToTitle(value: string): string {
    let summary = this.codes[value];
    console.log(summary);
    if (summary != null) {
      summary = summary
        .replace(/_|-/g, ' ')
        .toUpperCase()
        .toLowerCase()
        .replace(/\b\w/g, (s: any) => s.toUpperCase());
    }

    return summary;
  }

  showResponseAlert(responseCode: string, responseMessage: string) {
    const codePrefix = responseCode.charAt(0).toUpperCase();
    let severity: string;
    let summary: string;

    switch (codePrefix) {
      case 'S':
        severity = 'success';
        summary = 'Success';
        break;
      case 'E':
        severity = 'error';
        summary = 'Error';
        break;
      case 'W':
        severity = 'warn';
        summary = 'Warning';
        break;
      case 'I':
        severity = 'info';
        summary = 'Information';
        break;
      case 'G':
        severity = 'warn';
        summary = 'Warning';
        break;
      default:
        severity = 'info';
        summary = 'Notice';
    }

    this.messageService.add({
      severity,
      summary,
      detail: responseMessage,
    });
  }

  showCommonAlertMessage(responseMessage: string, responseCode?: string) {
    if (responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: responseMessage,
      });
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: responseMessage,
      });
    }
  }

  showAlertMessage(responseCode: string, responseMessage: string) {
    this.messageService.add({
      severity: 'warn',
      summary: responseCode,
      detail: this.enumToTitle(responseCode),
    });
  }

  showSuccessMessage(
    message: string = 'Operation is successful',
    title: string = 'Success'
  ) {
    this.messageService.add({
      severity: 'success',
      summary: title,
      detail: message,
    });
  }

  showErrorMessage(
    message: string = 'An Error Occured',
    title: string = 'Error'
  ) {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
    });
  }

  showWarningMessage(
    message: string = 'Operation is not complete',
    title: string = 'Warning'
  ) {
    this.messageService.add({
      severity: 'warn',
      summary: 'Warning',
      detail: message,
    });
  }
}
