/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsCardChargeHistoryListComponent } from './debit-card-operations-card-charge-history-list.component';

describe('DebitCardOperationsCardChargeHistoryListComponent', () => {
  let component: DebitCardOperationsCardChargeHistoryListComponent;
  let fixture: ComponentFixture<DebitCardOperationsCardChargeHistoryListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsCardChargeHistoryListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsCardChargeHistoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
