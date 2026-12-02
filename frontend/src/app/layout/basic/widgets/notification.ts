import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { NoticeIconModule, NoticeItem } from '@delon/abc/notice-icon';

@Component({
  selector: 'header-notification',
  template: `
    <notice-icon
      [data]="notifications()"
      [count]="3"
      btnClass="lintas-notice-btn"
      (clear)="onClear($event)"
      (select)="onSelect($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NoticeIconModule],
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
    }
  `,
})
export class HeaderNotification {
  protected readonly notifications = signal<NoticeItem[]>([
    {
      title: 'Notifications',
      list: [
        {
          title: 'System update available',
          description: 'A new version of Lintas Fleet is ready.',
          datetime: '10 minutes ago',
          color: 'blue',
        },
        {
          title: 'New user registered',
          description: 'A new fleet officer has joined the platform.',
          datetime: '1 hour ago',
          color: 'green',
        },
        {
          title: 'Tire replacement scheduled',
          description: 'Axle 1 tire replacement for Truck B 9021 UI tomorrow.',
          datetime: '2 hours ago',
          color: 'orange',
          read: true,
        },
      ],
      clearText: 'Clear All',
      emptyText: 'No notifications',
    },
  ]);

  protected onClear(title: string): void {
    this.notifications.update((tabs) =>
      tabs.map((t) => (t.title === title ? { ...t, list: [] } : t)),
    );
  }

  protected onSelect(event: { title: string; item: unknown }): void {
    console.log('Notification clicked:', event);
  }
}
