/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsRequestStatusListComponent } from './debit-card-operations-request-status-list.component';

describe('DebitCardOperationsRequestStatusListComponent', () => {
  let component: DebitCardOperationsRequestStatusListComponent;
  let fixture: ComponentFixture<DebitCardOperationsRequestStatusListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsRequestStatusListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsRequestStatusListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
