import { ComponentFixture, TestBed } from "@angular/core/testing";

import { I18nService } from "@bitwarden/common/platform/abstractions/i18n.service";
import { CipherType } from "@bitwarden/common/vault/enums";
import { ChipGroupItem } from "@bitwarden/components";

import { VaultQuickTypeFiltersComponent } from "./vault-quick-type-filters.component";

describe("VaultQuickTypeFiltersComponent", () => {
  let fixture: ComponentFixture<VaultQuickTypeFiltersComponent>;
  let component: VaultQuickTypeFiltersComponent;
  let emitted: (CipherType | null)[];

  const chips = (): ChipGroupItem[] => (component as any).chips();
  const select = (id: string) => (component as any).select({ id, label: id });
  const setSelected = (type: CipherType | null) => {
    fixture.componentRef.setInput("selected", type);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VaultQuickTypeFiltersComponent],
      providers: [{ provide: I18nService, useValue: { t: (key: string) => key } }],
    }).compileComponents();

    fixture = TestBed.createComponent(VaultQuickTypeFiltersComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput("options", [
      { value: CipherType.Login, label: "typeLogin", icon: "bwi-globe" },
      { value: CipherType.SecureNote, label: "typeNote", icon: "bwi-sticky-note" },
    ]);
    emitted = [];
    component.selectedChange.subscribe((v) => emitted.push(v));
    fixture.detectChanges();
  });

  it("shows an All chip followed by one chip per item type, with All selected", () => {
    expect(chips().map((c) => [c.label, c.variant])).toEqual([
      ["all", "primary"],
      ["typeLogin", "subtle"],
      ["typeNote", "subtle"],
    ]);
    expect(fixture.nativeElement.querySelectorAll("button").length).toBe(3);
  });

  it("emits the type when a type chip is clicked", () => {
    select(String(CipherType.SecureNote));
    expect(emitted).toEqual([CipherType.SecureNote]);
  });

  it("emits null when All is clicked", () => {
    setSelected(CipherType.Login);
    select("all");
    expect(emitted).toEqual([null]);
  });

  it("emits null when the selected chip is clicked again", () => {
    setSelected(CipherType.Login);
    select(String(CipherType.Login));
    expect(emitted).toEqual([null]);
  });

  it("highlights the selected type", () => {
    setSelected(CipherType.SecureNote);
    expect(chips().map((c) => c.variant)).toEqual(["subtle", "subtle", "primary"]);
  });
});
