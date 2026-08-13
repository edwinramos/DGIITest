import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="dgii-header">
      <div class="header-container">
        <div class="brand-group">
          <div class="logo-emblem">
            <span class="emblem-text">DGII</span>
          </div>
          <div class="brand-titles">
            <h1 class="portal-title">Dirección General de Impuestos Internos</h1>
            <p class="portal-subtitle">República Dominicana &bull; Dashboard de Directores — Consulta de ITBIS Reportado</p>
          </div>
        </div>

        <div class="header-actions">
          <div class="status-badge" title="Conexión activa con el backend .NET 10 API">
            <span class="status-dot"></span>
            <span>API Conectada</span>
          </div>
          
          <a href="http://localhost:5000/swagger" target="_blank" rel="noopener noreferrer" class="btn-swagger">
            <i class="icon-code"></i>
            <span>Swagger API</span>
          </a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .dgii-header {
      background: var(--bg-gradient);
      color: #FFFFFF;
      padding: 1.25rem 2rem;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      border-bottom: 3px solid var(--accent-teal);
    }

    .header-container {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .brand-group {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .logo-emblem {
      width: 52px;
      height: 52px;
      background: linear-gradient(135deg, var(--accent-teal), #0284C7);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 15px rgba(13, 148, 136, 0.4);
    }

    .emblem-text {
      font-family: var(--font-heading);
      font-weight: 800;
      font-size: 1.2rem;
      letter-spacing: -0.5px;
      color: #FFFFFF;
    }

    .portal-title {
      font-family: var(--font-heading);
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.01em;
      line-height: 1.2;
    }

    .portal-subtitle {
      font-size: 0.85rem;
      color: var(--text-light);
      margin-top: 2px;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 0.8rem;
      font-weight: 500;
      color: #E2E8F0;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      background-color: #10B981;
      border-radius: 50%;
      box-shadow: 0 0 8px #10B981;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { opacity: 1; }
      50% { opacity: 0.4; }
      100% { opacity: 1; }
    }

    .btn-swagger {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 255, 255, 0.12);
      color: #FFFFFF;
      text-decoration: none;
      padding: 7px 16px;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: all 0.2s ease;
    }

    .btn-swagger:hover {
      background: var(--accent-teal);
      border-color: var(--accent-teal);
      transform: translateY(-1px);
    }
  `]
})
export class HeaderComponent {}
