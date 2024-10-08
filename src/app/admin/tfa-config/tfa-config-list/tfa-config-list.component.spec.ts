import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TfaConfigListComponent } from './tfa-config-list.component';

describe('TfaConfigListComponent', () => {
  let component: TfaConfigListComponent;
  let fixture: ComponentFixture<TfaConfigListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TfaConfigListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TfaConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
