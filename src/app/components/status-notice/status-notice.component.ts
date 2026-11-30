import { Component, input } from '@angular/core';

@Component({
  selector: 'app-status-notice',
  template: `
    <aside class="notice" [attr.aria-label]="title()">
      <div class="notice-badge" aria-hidden="true">i</div>
      <div class="notice-body">
        <h3>{{ title() }}</h3>
        <p>{{ message() }}</p>
        <ng-content />
      </div>
    </aside>
  `,
  styles: [
    `
      .notice {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        background: var(--surface-notice);
        border: 1px solid var(--border-notice);
        border-left-width: 4px;
        border-radius: var(--radius-md);
        padding: 1.25rem 1.4rem;
      }

      .notice-badge {
        flex-shrink: 0;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: var(--text-notice);
        color: var(--surface-notice);
        font-family: var(--font-heading);
        font-weight: 800;
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 2px;
      }

      .notice-body h3 {
        color: var(--text-notice);
        font-size: 1.05rem;
        margin-bottom: 0.35rem;
      }

      .notice-body p {
        color: var(--text-notice);
        font-size: 0.96rem;
      }

      @media (max-width: 540px) {
        .notice {
          flex-direction: column;
          gap: 0.75rem;
        }
      }
    `,
  ],
})
export class StatusNoticeComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
}
