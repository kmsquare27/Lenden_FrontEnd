/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsActiveCardUsersListComponent } from './debit-card-operations-active-card-users-list.component';

describe('DebitCardOperationsActiveCardUsersListComponent', () => {
  let component: DebitCardOperationsActiveCardUsersListComponent;
  let fixture: ComponentFixture<DebitCardOperationsActiveCardUsersListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsActiveCardUsersListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsActiveCardUsersListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
