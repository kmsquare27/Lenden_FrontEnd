import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppsettingsFormComponent } from './appsettings-form.component';

describe('AppsettingsFormComponent', () => {
  let component: AppsettingsFormComponent;
  let fixture: ComponentFixture<AppsettingsFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppsettingsFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppsettingsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
