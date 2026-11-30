import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <header class="page-header">
      <div class="container">
        @if (eyebrow()) {
          <p class="header-eyebrow">{{ eyebrow() }}</p>
        }
        <h1>{{ title() }}</h1>
        @if (subtitle()) {
          <p class="header-subtitle">{{ subtitle() }}</p>
        }
      </div>
    </header>
  `,
  styles: [
    `
      .page-header {
        background: linear-gradient(135deg, var(--surface-dark) 0%, var(--surface-dark-elevated) 100%);
        color: var(--text-on-dark);
        padding: clamp(2.75rem, 5vw, 4.25rem) 0;
        border-bottom: 4px solid var(--brand-warm-on-dark);
      }

      .header-eyebrow {
        font-family: var(--font-heading);
        font-size: 0.8125rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--brand-warm-on-dark);
        margin-bottom: 0.65rem;
      }

      h1 {
        color: var(--text-on-dark);
        font-size: clamp(2rem, 4.2vw, 3rem);
        margin-bottom: 0.85rem;
        max-width: 780px;
      }

      .header-subtitle {
        color: var(--text-on-dark-muted);
        font-size: clamp(1.02rem, 1.8vw, 1.18rem);
        max-width: 680px;
      }
    `,
  ],
})
export class PageHeaderComponent {
  readonly eyebrow = input<string>('');
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
}
