import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantBanglaQrCodeFormComponent } from './merchant-bangla-qr-code-form.component';

describe('MerchantBanglaQrCodeFormComponent', () => {
  let component: MerchantBanglaQrCodeFormComponent;
  let fixture: ComponentFixture<MerchantBanglaQrCodeFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantBanglaQrCodeFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantBanglaQrCodeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
