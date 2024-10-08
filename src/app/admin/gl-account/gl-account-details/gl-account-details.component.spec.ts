import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlAccountDetailsComponent } from './gl-account-details.component';

describe('MerchantDetailsComponent', () => {
  let component: GlAccountDetailsComponent;
  let fixture: ComponentFixture<GlAccountDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GlAccountDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GlAccountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
