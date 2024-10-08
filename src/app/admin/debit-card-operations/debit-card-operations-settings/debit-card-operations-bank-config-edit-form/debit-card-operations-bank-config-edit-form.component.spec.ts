/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsBankConfigEditFormComponent } from './debit-card-operations-bank-config-edit-form.component';

describe('DebitCardOperationsBankConfigEditFormComponent', () => {
  let component: DebitCardOperationsBankConfigEditFormComponent;
  let fixture: ComponentFixture<DebitCardOperationsBankConfigEditFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsBankConfigEditFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsBankConfigEditFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
