import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantBankAccountFormComponent } from './merchant-bank-account-form.component';

describe('MerchantBankAccountFormComponent', () => {
  let component: MerchantBankAccountFormComponent;
  let fixture: ComponentFixture<MerchantBankAccountFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantBankAccountFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantBankAccountFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
