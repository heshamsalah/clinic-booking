import { Component, computed, inject } from '@angular/core';
import { ClinicStore } from '../Shared/clinic-store';
import { Language } from '../Shared/language';

const RING = 69;

@Component({
  selector: 'app-clock',
  templateUrl: './clock.html',
  styleUrl: './clock.css',
})
export class Clock {
  protected readonly store = inject(ClinicStore);
  protected readonly language = inject(Language);
  protected readonly text = this.language.text;
  protected readonly digits = this.language.digits;

  protected readonly ticks = [8, 9, 10, 11, 12, 1, 2, 3, 4].map(
    (hour) => `M${point(hour * 30, 56)}L${point(hour * 30, 53)}`,
  );

  private readonly partAngle = computed(() => this.store.hours().slotMinutes / 2);

  protected readonly closedDots = computed(() => {
    const open = this.store.times().map((time) => angleOf(time) % 360);
    if (!open.length) {
      return [];
    }

    const part = this.partAngle();
    const angles = Array.from({ length: 360 / part }, (_, index) => index * part);

    return angles
      .filter((angle) => !open.includes(angle) && Math.abs(angle - 180) > 20)
      .map((angle) => position(angle, RING));
  });

  protected readonly slots = computed(() => {
    const total = this.store.team().length;

    return this.store.slots().map((slot) => {
      const angle = angleOf(slot.time);
      return {
        ...slot,
        angle,
        arc: arc(angle, this.partAngle()),
        label: position(angle, RING),
        isSelected: slot.time === this.store.slot()?.time,
        total,
      };
    });
  });

  protected readonly hourAngle = computed(() => angleOf(this.store.slot()?.time ?? '12:00'));
  protected readonly minuteAngle = computed(() => this.hourAngle() * 12);
}

function angleOf(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 30 + minutes / 2;
}

function position(angle: number, radius: number): { x: number; y: number } {
  const radians = (angle * Math.PI) / 180;
  return { x: radius * Math.sin(radians), y: -radius * Math.cos(radians) };
}

function point(angle: number, radius: number): string {
  const { x, y } = position(angle, radius);
  return `${x.toFixed(2)} ${y.toFixed(2)}`;
}

function arc(angle: number, partAngle: number): string {
  const half = partAngle / 2 - 0.9;
  return `M${point(angle - half, RING)}A${RING} ${RING} 0 0 1 ${point(angle + half, RING)}`;
}
