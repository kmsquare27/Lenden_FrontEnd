import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRegisteredFormComponent } from './merchant-registered-form.component';

describe('MerchantRegisteredFormComponent', () => {
  let component: MerchantRegisteredFormComponent;
  let fixture: ComponentFixture<MerchantRegisteredFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRegisteredFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRegisteredFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
