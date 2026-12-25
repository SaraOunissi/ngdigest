import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '@shared/components/icon/icon';
import { ChartColor, SourceRef } from '../../../domain/models/observatoire.model';

export interface ChartTableCell {
  readonly text: string;
  readonly color?: ChartColor;
  readonly num?: boolean;
}

export interface ChartTable {
  readonly headKeys: readonly string[];
  readonly rows: readonly { readonly cells: readonly ChartTableCell[] }[];
}

/**
 * Footer of a chart card: the accessible `<details>` data table (text
 * fallback for the SVG) and the dated source link(s).
 * Split out of `ChartBlockComponent` to keep each stylesheet under the
 * 4 kB component budget; presentational only.
 */
@Component({
  selector: 'app-chart-footer',
  imports: [TranslatePipe, IconComponent],
  templateUrl: './chart-footer.html',
  styleUrl: './chart-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartFooterComponent {
  readonly table = input.required<ChartTable>();
  /** Table caption: the chart title. */
  readonly caption = input.required<string>();
  readonly source = input.required<SourceRef>();
  readonly source2 = input<SourceRef>();
}
