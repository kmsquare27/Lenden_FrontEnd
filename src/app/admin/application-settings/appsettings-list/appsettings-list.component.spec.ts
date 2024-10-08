import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppsettingsListComponent } from './appsettings-list.component';

describe('AppsettingsListComponent', () => {
  let component: AppsettingsListComponent;
  let fixture: ComponentFixture<AppsettingsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppsettingsListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppsettingsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
