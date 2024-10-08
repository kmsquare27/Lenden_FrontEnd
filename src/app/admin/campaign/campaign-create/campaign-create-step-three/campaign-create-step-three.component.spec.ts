import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignCreateStepThreeComponent } from './campaign-create-step-three.component';

describe('CampaignCreateStepThreeComponent', () => {
  let component: CampaignCreateStepThreeComponent;
  let fixture: ComponentFixture<CampaignCreateStepThreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CampaignCreateStepThreeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampaignCreateStepThreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
