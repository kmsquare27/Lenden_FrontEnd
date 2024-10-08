import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletFeatureConfigCreateComponent } from './multi-wallet-feature-config-create.component';

describe('MultiWalletFeatureConfigCreateComponent', () => {
  let component: MultiWalletFeatureConfigCreateComponent;
  let fixture: ComponentFixture<MultiWalletFeatureConfigCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletFeatureConfigCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletFeatureConfigCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
