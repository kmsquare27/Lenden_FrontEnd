import { Component, OnInit } from '@angular/core';
import { RestrictedPassword } from '../password-policy.model';
import { PasswordPolicyService } from '../password-policy.service';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'app-restricted-password-list',
  templateUrl: './restricted-password-list.component.html',
  styleUrls: ['./restricted-password-list.component.scss'],
})
export class RestrictedPasswordListComponent implements OnInit {
  restrictedPasswords: RestrictedPassword[] = [];
  isLoading: boolean = false;
  totalRecords: number = 0;
  queryModel = {
    pageSize: 10,
    page: 1,
  };
  constructor(private passwordRestrictionService: PasswordPolicyService) {}

  ngOnInit() {
    this.fetchRestrictedPasswords();
  }

  fetchRestrictedPasswords() {
    this.isLoading = true;
    this.passwordRestrictionService.getRestrictedPasswords().subscribe({
      next: (response: any) => {
        this.restrictedPasswords = response.data || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
      },
    });
  }
  loadData(event: LazyLoadEvent) {
    this.queryModel.page = event.first! / event.rows! + 1;
    this.queryModel.pageSize = event.rows!;
    this.fetchRestrictedPasswords();
  }

  editRestriction(password: RestrictedPassword) {
    console.log('Edit restriction:', password);
    alert(`Editing restriction for: ${password.password}`);
  }
}
