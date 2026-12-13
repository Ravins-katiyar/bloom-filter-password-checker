import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { ApplicationServices } from './services/application-services/application-services';
import { of } from 'rxjs';

describe('App', () => {
  let mockAppServices: any;

  beforeEach(async () => {
    mockAppServices = {
      route: () => of({}),
      markReady: () => {},
      receive: () => {},
      status: () => 'pending',
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: ApplicationServices, useValue: mockAppServices },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render router-outlet', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')?.tagName).toBe('ROUTER-OUTLET');
  });
});
