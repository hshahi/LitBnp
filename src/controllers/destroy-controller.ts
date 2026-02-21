import { type ReactiveController, type ReactiveControllerHost } from 'lit';
import { Subject, type MonoTypeOperatorFunction } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export class DestroyController implements ReactiveController {
  readonly destroy$ = new Subject<void>();

  constructor(private host: ReactiveControllerHost) {
    this.host.addController(this);
  }

  hostConnected(): void {
    if (this.destroy$.closed) {
      (this as { destroy$: Subject<void> }).destroy$ = new Subject<void>();
    }
  }

  hostDisconnected(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  takeUntilDestroyed<T>(): MonoTypeOperatorFunction<T> {
    return takeUntil<T>(this.destroy$);
  }
}

export function takeUntilDestroyed<T>(
  controller: DestroyController,
): MonoTypeOperatorFunction<T> {
  return takeUntil<T>(controller.destroy$);
}
