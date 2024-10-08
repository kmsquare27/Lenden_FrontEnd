import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantFileComponent } from './merchant-file.component';

describe('MerchantFileComponent', () => {
  let component: MerchantFileComponent;
  let fixture: ComponentFixture<MerchantFileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantFileComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
