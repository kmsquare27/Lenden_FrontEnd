import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletFeatureConfigListComponent } from './multi-wallet-feature-config-list.component';

describe('MultiWalletFeatureConfigListComponent', () => {
  let component: MultiWalletFeatureConfigListComponent;
  let fixture: ComponentFixture<MultiWalletFeatureConfigListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletFeatureConfigListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletFeatureConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
