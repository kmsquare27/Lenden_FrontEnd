/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsTransactionHistoryListComponent } from './debit-card-operations-transaction-history-list.component';

describe('DebitCardOperationsTransactionHistoryListComponent', () => {
  let component: DebitCardOperationsTransactionHistoryListComponent;
  let fixture: ComponentFixture<DebitCardOperationsTransactionHistoryListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsTransactionHistoryListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsTransactionHistoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
