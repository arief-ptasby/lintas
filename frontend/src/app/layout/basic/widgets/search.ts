import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'header-search',
  template: `
    <div class="header-ticker" aria-label="Announcements">
      <div class="header-ticker__track">
        <span class="header-ticker__text">
          Welcome to Lintas Fleet — Logistics operations overview — Dummy announcement text — System
          maintenance scheduled for Sunday
        </span>
        <span class="header-ticker__text" aria-hidden="true">
          Welcome to Lintas Fleet — Logistics operations overview — Dummy announcement text — System
          maintenance scheduled for Sunday
        </span>
      </div>
    </div>
  `,
  host: {
    class: 'alain-default__search',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderSearch {}
