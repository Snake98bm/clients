import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormBuilder } from "@angular/forms";
import { BehaviorSubject } from "rxjs";

import { I18nService } from "@bitwarden/common/platform/abstractions/i18n.service";
import { CipherType } from "@bitwarden/common/vault/enums";
import { ChipGroupItem } from "@bitwarden/components";

import {
  PopupListFilter,
  VaultPopupListFiltersService,
} from "../../../services/vault-popup-list-filters.service";

import { VaultQuickTypeFiltersComponent } from "./vault-quick-type-filters.component";

describe("VaultQuickTypeFiltersComponent", () => {
  let fixture: ComponentFixture<VaultQuickTypeFiltersComponent>;
  let component: VaultQuickTypeFiltersComponent;
  let filterForm: ReturnType<FormBuilder["group"]>;

  const chips = (): ChipGroupItem[] => (component as any).chips();
  const select = (id: string) => (component as any).select({ id, label: id });

  beforeEach(async () => {
    filterForm = new FormBuilder().group<PopupListFilter>({
      organization: null,
      collection: null,
      folder: null,
      cipherType: null,
    });

    await TestBed.configureTestingModule({
      imports: [VaultQuickTypeFiltersComponent],
      providers: [
        { provide: I18nService, useValue: { t: (key: string) => key } },
        {
          provide: VaultPopupListFiltersService,
          useValue: {
            filterForm,
            cipherTypes$: new BehaviorSubject([
              { value: CipherType.Login, label: "typeLogin", icon: "bwi-globe" },
              { value: CipherType.SecureNote, label: "typeNote", icon: "bwi-sticky-note" },
            ]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VaultQuickTypeFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("shows an All chip followed by one chip per item type, with All selected", () => {
    expect(chips().map((c) => [c.label, c.variant])).toEqual([
      ["all", "primary"],
      ["typeLogin", "subtle"],
      ["typeNote", "subtle"],
    ]);
  });

  it("sets the type filter when a type chip is selected", () => {
    select(String(CipherType.SecureNote));

    expect(filterForm.value.cipherType).toBe(CipherType.SecureNote);
    expect(chips().find((c) => c.label === "typeNote")?.variant).toBe("primary");
    expect(chips().find((c) => c.label === "all")?.variant).toBe("subtle");
  });

  it("clears the type filter when All is selected", () => {
    filterForm.patchValue({ cipherType: CipherType.Login });

    select("all");

    expect(filterForm.value.cipherType).toBeNull();
  });

  it("clears the type filter when the selected type chip is selected again", () => {
    select(String(CipherType.Login));
    select(String(CipherType.Login));

    expect(filterForm.value.cipherType).toBeNull();
  });

  it("follows the type chosen in the filter panel", () => {
    filterForm.patchValue({ cipherType: CipherType.Login });

    expect(chips().find((c) => c.label === "typeLogin")?.variant).toBe("primary");
  });
});
