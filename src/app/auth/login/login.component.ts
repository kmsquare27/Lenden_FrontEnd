import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { DynamicMenuService } from 'src/app/admin/dynamic-menu/dynamic-menu.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AccountService } from '../account.service';
import { AuthTokenService } from '../auth-token.service';
import { AuthService } from '../auth.service';
import { EncryptionService } from '../encryption.service';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    standalone: false
})
export class LoginComponent implements OnInit {
  @ViewChild('username', { static: false })
  username!: ElementRef;

  authenticationError = false;

  showPassword = false;
  loading = false;

  loginForm = new FormGroup({
    userIdentity: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    // rememberMe: new FormControl(false, {
    //   nonNullable: true,
    //   validators: [Validators.required],
    // }),
  });

  constructor(
    private accountService: AccountService,
    private authService: AuthService,
    private authTokenService: AuthTokenService,
    private alertService: AlertService,
    private dynamicMenuService: DynamicMenuService,
    private router: Router,
    private messageService: MessageService,
    private encryptionService: EncryptionService
  ) {}

  ngOnInit(): void {
    const rememberedUsername = localStorage.getItem('rememberedUsername');
    if (rememberedUsername) {
      this.loginForm.get('userIdentity')?.setValue(rememberedUsername);
    }

    // if already authenticated then navigate to home page
    if (this.authTokenService.getToken().token) {
      this.accountService.identity().subscribe((res: any) => {
        const account = res?.data;
        if (this.accountService.isAuthenticated(account)) {
          this.router.navigate(['']);
        }
      });
    }
  }

  ngAfterViewInit(): void {
    this.username?.nativeElement.focus();
  }

  getAssignedMenus() {
    this.dynamicMenuService.assignedMenus().subscribe({
      next: (res: any) => {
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

  login(): void {
    const loginData = this.loginForm.getRawValue();
    loginData.password = this.encryptionService.encrypt(loginData.password);
    this.loading = true;
    this.authService.login(loginData).subscribe({
      next: () => {
        this.loading = false;
        this.authenticationError = false;

        const username = this.loginForm.get('userIdentity')?.value;
        if (this.loginForm.get('rememberMe')?.value) {
          localStorage.setItem(
            'rememberedUsername',
            this.loginForm.get('userIdentity')?.value ?? ''
          );
        } else {
          localStorage.removeItem('rememberedUsername');
        }
        if (!this.router.getCurrentNavigation()) {
          // There were no routing during login (eg from navigationToStoredUrl)
          // this.router.navigate(['']);
          this.getEmoneyAlertMessage(username);
          this.getAssignedMenus();
        }
      },
      error: () => {
        this.authenticationError = true;
        this.loading = false;
      },
    });
  }

  getEmoneyAlertMessage(username: any) {
    this.accountService.getEmoneymessage(username).subscribe({
      next: (res: any) => {
        if (res.data.isVisible) {
          this.messageService.add({
            severity: 'info',
            summary: 'Info',
            detail: res.data.message,
          });
        }
      },
    });
  }
  hasError(
    controlName: 'userIdentity' | 'password',
    errorName: string
  ): boolean {
    return this.loginForm.controls[controlName]?.hasError(errorName) ?? false;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}
