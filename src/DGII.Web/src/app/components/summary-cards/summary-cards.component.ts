import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RdCurrencyPipe } from '../../pipes/rd-currency.pipe';

@Component({
  selector: 'app-summary-cards',
  standalone: true,
  imports: [CommonModule, RdCurrencyPipe],
  template: `
    <div class="summary-grid">
      <div class="summary-card card-blue">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
        <div class="card-info">
          <span class="card-label">Contribuyentes Registrados</span>
          <div class="card-value" *ngIf="!loading">{{ totalTaxpayers }}</div>
          <div class="skeleton card-skeleton" *ngIf="loading"></div>
        </div>
      </div>

      <div class="summary-card card-green">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <div class="card-info">
          <span class="card-label">Contribuyentes Activos</span>
          <div class="card-value" *ngIf="!loading">{{ activeTaxpayers }}</div>
          <div class="skeleton card-skeleton" *ngIf="loading"></div>
        </div>
      </div>

      <div class="summary-card card-teal">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
        <div class="card-info">
          <span class="card-label">Total ITBIS 18% Reportado</span>
          <div class="card-value highlight-currency" *ngIf="!loading">
            {{ totalItbisCollected | rdCurrency }}
          </div>
          <div class="skeleton card-skeleton" *ngIf="loading"></div>
        </div>
      </div>

      <div class="summary-card card-purple">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        </div>
        <div class="card-info">
          <span class="card-label">Comprobantes Procesados</span>
          <div class="card-value" *ngIf="!loading">{{ totalReceiptsCount }}</div>
          <div class="skeleton card-skeleton" *ngIf="loading"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    .summary-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      padding: 1.25rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.25rem;
      box-shadow: var(--card-shadow);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .summary-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 35px -5px rgba(15, 23, 42, 0.12);
    }

    .card-icon {
      width: 50px;
      height: 50px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .card-blue .card-icon { background: #EFF6FF; color: #2563EB; }
    .card-green .card-icon { background: #ECFDF5; color: #059669; }
    .card-teal .card-icon { background: #F0FDFA; color: #0D9488; }
    .card-purple .card-icon { background: #F5F3FF; color: #7C3AED; }

    .card-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .card-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .card-value {
      font-family: var(--font-heading);
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .highlight-currency {
      color: var(--accent-teal);
    }

    .card-skeleton {
      height: 28px;
      width: 120px;
      margin-top: 4px;
    }
  `]
})
export class SummaryCardsComponent {
  @Input() totalTaxpayers: number = 0;
  @Input() activeTaxpayers: number = 0;
  @Input() totalItbisCollected: number = 0;
  @Input() totalReceiptsCount: number = 0;
  @Input() loading: boolean = false;
}
