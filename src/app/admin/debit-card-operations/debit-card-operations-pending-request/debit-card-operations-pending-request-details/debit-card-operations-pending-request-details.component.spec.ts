/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsPendingRequestDetailsComponent } from './debit-card-operations-pending-request-details.component';

describe('DebitCardOperationsPendingRequestDetailsComponent', () => {
  let component: DebitCardOperationsPendingRequestDetailsComponent;
  let fixture: ComponentFixture<DebitCardOperationsPendingRequestDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsPendingRequestDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsPendingRequestDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
