import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingService } from '../../core/services/loading.service';
import { AccountService } from '../account.service';
import { AuthService } from '../auth.service';

@Component({
    selector: 'app-logout',
    template: '<div></div>',
    styleUrls: [],
    standalone: false
})
export class LogoutComponent implements OnInit {

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.logout();
  }

  logout(): void {
    this.authService.logout();
  }
}
