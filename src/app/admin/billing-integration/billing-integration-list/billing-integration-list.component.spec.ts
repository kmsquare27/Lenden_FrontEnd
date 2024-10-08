import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingIntegrationListComponent } from './billing-integration-list.component';

describe('BillingIntegrationListComponent', () => {
  let component: BillingIntegrationListComponent;
  let fixture: ComponentFixture<BillingIntegrationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingIntegrationListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillingIntegrationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
