/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';
import { DebitCardOpeartionsPendingRequestListComponent } from './debit-card-opeartions-pending-request-list.component';

describe('DebitCardOpeartionsPendingRequestListComponent', () => {
  let component: DebitCardOpeartionsPendingRequestListComponent;
  let fixture: ComponentFixture<DebitCardOpeartionsPendingRequestListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOpeartionsPendingRequestListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOpeartionsPendingRequestListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
