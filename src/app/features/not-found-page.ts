import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="page-header">
      <div>
        <h1>Página no encontrada</h1>
        <p>La ruta solicitada no existe en el panel.</p>
      </div>
      <div class="actions">
        <a class="btn" routerLink="/dashboard">Volver al dashboard</a>
      </div>
    </header>
  `,
})
export class NotFoundPage {}
