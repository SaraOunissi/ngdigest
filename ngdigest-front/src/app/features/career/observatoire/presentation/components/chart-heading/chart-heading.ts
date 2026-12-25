import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Heading of a chart card: title, editorial angle and optional anchor chips.
 * Split out of `ChartBlockComponent` to keep each stylesheet under the
 * 4 kB component budget; presentational only.
 */
@Component({
  selector: 'app-chart-heading',
  templateUrl: './chart-heading.html',
  styleUrl: './chart-heading.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartHeadingComponent {
  readonly title = input.required<string>();
  readonly angle = input.required<string>();
  readonly anchors = input<readonly string[] | null>(null);
}
