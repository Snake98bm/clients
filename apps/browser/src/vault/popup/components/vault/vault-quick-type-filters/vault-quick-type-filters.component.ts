import { ChangeDetectionStrategy, Component, computed, inject, input, output } from "@angular/core";

import { JslibModule } from "@bitwarden/angular/jslib.module";
import { I18nService } from "@bitwarden/common/platform/abstractions/i18n.service";
import { CipherType } from "@bitwarden/common/vault/enums";
import { ChipActionComponent, ChipFilterOption, ChipGroupItem } from "@bitwarden/components";

const ALL = "all";

/**
 * Always-visible row of item type chips (All, Login, Card, Identity, Note, ...) above the vault
 * list, so a type can be picked with one click instead of opening the filter panel. The host
 * binds it to its own "Type" filter, so the two always agree.
 */
@Component({
  selector: "app-vault-quick-type-filters",
  template: `<div
    role="group"
    class="tw-flex tw-flex-wrap tw-gap-1"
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
  private readonly i18nService = inject(I18nService);

  /** The item types to offer, as the "Type" filter lists them. */
  readonly options = input<ChipFilterOption<CipherType>[] | null>([]);
  /** The selected type; `null` means all items. */
  readonly selected = input<CipherType | null | undefined>(null);
  /** Emits the newly selected type, or `null` for all items. */
  readonly selectedChange = output<CipherType | null>();

  protected readonly chips = computed<ChipGroupItem[]>(() => {
    const selected = this.selected() ?? null;
    return [
      {
        id: ALL,
        label: this.i18nService.t("all"),
        startIcon: "bwi-list",
        variant: selected === null ? "primary" : "subtle",
      },
      ...(this.options() ?? []).map((o): ChipGroupItem => ({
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
    this.selectedChange.emit(type === (this.selected() ?? null) ? null : type);
  }
}
