import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CogConfigComponent } from './cog-config.component';

describe('CogConfigComponent', () => {
  let component: CogConfigComponent;
  let fixture: ComponentFixture<CogConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CogConfigComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CogConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
