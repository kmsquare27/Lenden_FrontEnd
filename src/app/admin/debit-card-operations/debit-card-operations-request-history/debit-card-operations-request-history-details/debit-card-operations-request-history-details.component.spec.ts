/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsRequestHistoryDetailsComponent } from './debit-card-operations-request-history-details.component';

describe('DebitCardOperationsRequestHistoryDetailsComponent', () => {
  let component: DebitCardOperationsRequestHistoryDetailsComponent;
  let fixture: ComponentFixture<DebitCardOperationsRequestHistoryDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsRequestHistoryDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsRequestHistoryDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
