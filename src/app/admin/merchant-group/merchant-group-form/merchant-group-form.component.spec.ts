import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantGroupFormComponent } from './merchant-group-form.component';

describe('MerchantGroupFormComponent', () => {
  let component: MerchantGroupFormComponent;
  let fixture: ComponentFixture<MerchantGroupFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantGroupFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantGroupFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
