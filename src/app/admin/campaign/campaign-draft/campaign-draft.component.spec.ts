import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignDraftComponent } from './campaign-draft.component';

describe('CampaignDraftComponent', () => {
  let component: CampaignDraftComponent;
  let fixture: ComponentFixture<CampaignDraftComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CampaignDraftComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampaignDraftComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
