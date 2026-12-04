import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-toast-outlet',
  template: `
    @for (t of toastService.toasts(); track t.id) {
      <div class="toast window" role="status">
        <i class="pixelart-icons-font-{{ t.icon }} icon" aria-hidden="true"></i>
        <span class="toast-message">{{ t.message }}</span>
        <button
          type="button"
          class="tb-btn"
          (click)="toastService.dismiss(t.id)"
          aria-label="Fermer la notification"
        >
          <i class="pixelart-icons-font-close icon" aria-hidden="true"></i>
        </button>
      </div>
    }
  `,
  styles: `
    :host {
      position: fixed;
      right: 12px;
      bottom: calc(var(--taskbar-height) + 12px);
      z-index: 200;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      pointer-events: none;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 8px;
      width: auto;
      max-width: min(320px, calc(100vw - 24px));
      padding: 6px 6px 6px 10px;
      pointer-events: auto;
      animation: toast-in 120ms steps(3);
    }
    .toast-message {
      flex: 1;
    }
    @keyframes toast-in {
      from {
        transform: translateY(12px);
        opacity: 0;
      }
    }
  `,
})
export class ToastOutlet {
  protected readonly toastService = inject(ToastService);
}
