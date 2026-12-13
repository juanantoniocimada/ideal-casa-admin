import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly document = inject(DOCUMENT);

  /**
   * Frontal publico: en produccion el admin vive en admin.<dominio> y el
   * frontal en <dominio>; en local se mantiene el puerto 4300 del frontal.
   */
  readonly publicFrontendUrl = ((): string => {
    const location = this.document.location;
    const host = location?.hostname ?? '';
    if (host.startsWith('admin.')) {
      return `${location.protocol}//${host.slice('admin.'.length)}`;
    }
    return 'http://localhost:4300';
  })();

  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
