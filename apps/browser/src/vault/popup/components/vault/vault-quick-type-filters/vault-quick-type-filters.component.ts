import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { startWith } from "rxjs";

import { JslibModule } from "@bitwarden/angular/jslib.module";
import { I18nService } from "@bitwarden/common/platform/abstractions/i18n.service";
import { CipherType } from "@bitwarden/common/vault/enums";
import { ChipActionComponent, ChipGroupItem } from "@bitwarden/components";

import { VaultPopupListFiltersService } from "../../../services/vault-popup-list-filters.service";

const ALL = "all";

/**
 * Always-visible row of item type chips (All, Login, Card, Identity, Note, ...) above the vault
 * list, so a type can be picked with one click instead of opening the filter panel. It drives the
 * same `cipherType` filter as the "Type" chip in that panel, so the two always agree.
 */
@Component({
  selector: "app-vault-quick-type-filters",
  template: `<div
    role="group"
    class="tw-flex tw-flex-wrap tw-gap-1 tw-mt-2"
    data-testid="quick-type-filters"
    [attr.aria-label]="'type' | i18n"
  >
    @for (chip of chips(); track chip.id) {
      <button
        type="button"
        bit-chip-action
        size="small"
        [variant]="chip.variant"
        [startIcon]="chip.startIcon"
        [label]="chip.label"
        [attr.aria-pressed]="chip.variant === 'primary'"
        (click)="select(chip)"
      ></button>
    }
  </div>`,
  imports: [ChipActionComponent, JslibModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VaultQuickTypeFiltersComponent {
  private readonly filtersService = inject(VaultPopupListFiltersService);
  private readonly i18nService = inject(I18nService);
  private readonly cipherTypeControl = this.filtersService.filterForm.controls.cipherType;

  private readonly options = toSignal(this.filtersService.cipherTypes$, { initialValue: [] });
  private readonly selected = toSignal(
    this.cipherTypeControl.valueChanges.pipe(startWith(this.cipherTypeControl.value)),
    { initialValue: null },
  );

  protected readonly chips = computed<ChipGroupItem[]>(() => {
    const selected = this.selected() ?? null;
    return [
      {
        id: ALL,
        label: this.i18nService.t("all"),
        startIcon: "bwi-list",
        variant: selected === null ? "primary" : "subtle",
      },
      ...this.options().map((o): ChipGroupItem => ({
        id: String(o.value),
        label: o.label,
        startIcon: o.icon,
        variant: selected === o.value ? "primary" : "subtle",
      })),
    ];
  });

  protected select(chip: ChipGroupItem): void {
    const type = chip.id === ALL ? null : (Number(chip.id) as CipherType);
    // Clicking the chip that is already selected goes back to all items.
    this.cipherTypeControl.setValue(type === this.selected() ? null : type);
  }
}
