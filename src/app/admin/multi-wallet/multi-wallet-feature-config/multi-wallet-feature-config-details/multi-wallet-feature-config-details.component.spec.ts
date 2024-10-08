import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletFeatureConfigDetailsComponent } from './multi-wallet-feature-config-details.component';

describe('MultiWalletFeatureConfigDetailsComponent', () => {
  let component: MultiWalletFeatureConfigDetailsComponent;
  let fixture: ComponentFixture<MultiWalletFeatureConfigDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletFeatureConfigDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletFeatureConfigDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
