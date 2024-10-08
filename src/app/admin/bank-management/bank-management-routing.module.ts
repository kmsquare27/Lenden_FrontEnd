import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { BankInfoListComponent } from './bank-info-list/bank-info-list.component';
import { AddBankComponent } from './add-bank/add-bank.component';
import { BankDetailsComponent } from './bank-details/bank-details.component';
import { BankFormComponent } from './bank-form/bank-form.component';
import { BranchFormComponent } from './branch-form/branch-form.component';
import { LinkedBankListComponent } from './linked-bank-list/linked-bank-list.component';

const routes: Routes | any = [
  { path: '', component: BankInfoListComponent },
  { path: 'user-linked-banks/type/:type', component: LinkedBankListComponent },
  { path: 'add-bank', component: AddBankComponent },
  { path: 'details/:id', component: BankDetailsComponent },
  { path: 'edit/:id', component: BankFormComponent },
  { path: ':bankCode/branch/edit/:branchCode', component: BranchFormComponent },
  { path: '**', redirectTo: '' }
]

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class BankManagementRoutingModule { }
