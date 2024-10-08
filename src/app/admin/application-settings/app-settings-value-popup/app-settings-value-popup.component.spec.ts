import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppSettingsValuePopupComponent } from './app-settings-value-popup.component';

describe('AppSettingsValuePopupComponent', () => {
  let component: AppSettingsValuePopupComponent;
  let fixture: ComponentFixture<AppSettingsValuePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppSettingsValuePopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppSettingsValuePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});