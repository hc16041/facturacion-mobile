import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App shell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('creates the shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // S2: four fixed destinations in the bottom tab bar.
  it('renders the four mobile destinations', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.tabbar__item'),
    ).map((link) => ({
      label: link.querySelector('span')?.textContent?.trim(),
      href: link.getAttribute('href'),
    }));

    expect(links).toEqual([
      { label: 'Inicio', href: '/inicio' },
      { label: 'DTE', href: '/dte' },
      { label: 'Cobros', href: '/cobros' },
      { label: 'Ajustes', href: '/ajustes' },
    ]);
  });

  // S2: every destination is a real touch target, not an icon alone.
  it('gives every tab an accessible label', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const items = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.tabbar__item'),
    );

    for (const item of items) {
      expect(item.textContent?.trim().length).toBeGreaterThan(0);
      expect(item.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
