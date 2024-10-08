import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRegisteredBankFormComponent } from './merchant-registered-bank-form.component';

describe('MerchantRegisteredBankFormComponent', () => {
  let component: MerchantRegisteredBankFormComponent;
  let fixture: ComponentFixture<MerchantRegisteredBankFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRegisteredBankFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRegisteredBankFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
