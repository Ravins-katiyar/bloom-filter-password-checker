import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { PasswordService } from './services/password.service';
import { of } from 'rxjs';

describe('App', () => {
  let mockPasswordService: any;

  beforeEach(async () => {
    mockPasswordService = {
      checkPassword: () => of({ weak: false, message: 'Safe', sha1Hash: '', probes: [] })
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: PasswordService, useValue: mockPasswordService }
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('AEGIS FILTER');
  });
});
