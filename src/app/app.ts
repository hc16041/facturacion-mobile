import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

interface Tab {
  path: string;
  label: string;
  exact: boolean;
  paths: readonly string[];
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);

  protected readonly title = signal('Facturación');
  protected readonly subtitle = signal('');
  /** Login owns the whole screen: no shell header, no tab bar. */
  protected readonly fullscreen = signal(false);

  protected readonly tabs: readonly Tab[] = [
    {
      path: '/inicio',
      label: 'Inicio',
      exact: true,
      paths: ['M3.5 10.5 12 3.5l8.5 7', 'M5.5 9.5V20.5h13V9.5'],
    },
    {
      path: '/dte',
      label: 'DTE',
      exact: false,
      paths: ['M7 3.5h7.5L19 8v12.5H7z', 'M14.5 3.5V8H19', 'M10 12h6', 'M10 15.5h6'],
    },
    {
      path: '/cobros',
      label: 'Cobros',
      exact: false,
      paths: [
        'M3.5 8.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z',
        'M16 11.5h4v3h-4a1.5 1.5 0 0 1 0-3z',
      ],
    },
    {
      path: '/ajustes',
      label: 'Ajustes',
      exact: false,
      paths: ['M4 7.5h8', 'M16 7.5h4', 'M4 16.5h4', 'M12 16.5h8', 'M12 5.5v4', 'M8 14.5v4'],
    },
  ];

  constructor() {
    // The shell owns the header; each route declares its own title in route data.
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.syncHeader());

    this.syncHeader();
  }

  private syncHeader() {
    let route = this.router.routerState.root;
    while (route.firstChild) route = route.firstChild;

    this.title.set((route.snapshot.data['title'] as string | undefined) ?? 'Facturación');
    this.subtitle.set((route.snapshot.data['subtitle'] as string | undefined) ?? '');
    this.fullscreen.set(route.snapshot.data["fullscreen"] === true);
  }
}
