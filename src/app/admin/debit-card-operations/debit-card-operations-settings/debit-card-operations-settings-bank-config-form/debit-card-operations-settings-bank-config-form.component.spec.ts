/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DebitCardOperationsSettingsBankConfigFormComponent } from './debit-card-operations-settings-bank-config-form.component';

describe('DebitCardOperationsSettingsBankConfigFormComponent', () => {
  let component: DebitCardOperationsSettingsBankConfigFormComponent;
  let fixture: ComponentFixture<DebitCardOperationsSettingsBankConfigFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebitCardOperationsSettingsBankConfigFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebitCardOperationsSettingsBankConfigFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
