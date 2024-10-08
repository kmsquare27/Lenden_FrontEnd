import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingIntegrationFormComponent } from './billing-integration-form.component';

describe('BillingIntegrationFormComponent', () => {
  let component: BillingIntegrationFormComponent;
  let fixture: ComponentFixture<BillingIntegrationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingIntegrationFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillingIntegrationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
