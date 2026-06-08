import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GownComponent } from './gown';

describe('Gown', () => {
  let component: GownComponent;
  let fixture: ComponentFixture<GownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GownComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
