import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingIntegrationFilterComponent } from './billing-integration-filter.component';

describe('BillingIntegrationFilterComponent', () => {
  let component: BillingIntegrationFilterComponent;
  let fixture: ComponentFixture<BillingIntegrationFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingIntegrationFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillingIntegrationFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
