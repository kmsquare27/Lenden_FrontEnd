/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsSettingsActiveBankListComponent } from './debit-card-operations-settings-active-bank-list.component';

describe('DebitCardOperationsSettingsActiveBankListComponent', () => {
  let component: DebitCardOperationsSettingsActiveBankListComponent;
  let fixture: ComponentFixture<DebitCardOperationsSettingsActiveBankListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsSettingsActiveBankListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsSettingsActiveBankListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
