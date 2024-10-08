import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignCreateStepOneComponent } from './campaign-create-step-one.component';

describe('CampaignCreateStepOneComponent', () => {
  let component: CampaignCreateStepOneComponent;
  let fixture: ComponentFixture<CampaignCreateStepOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CampaignCreateStepOneComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampaignCreateStepOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
