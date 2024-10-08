/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsRequestHistoryEditComponent } from './debit-card-operations-request-history-edit.component';

describe('DebitCardOperationsRequestHistoryEditComponent', () => {
  let component: DebitCardOperationsRequestHistoryEditComponent;
  let fixture: ComponentFixture<DebitCardOperationsRequestHistoryEditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsRequestHistoryEditComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsRequestHistoryEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
