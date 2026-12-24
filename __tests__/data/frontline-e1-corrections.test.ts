import { describe, it, expect } from "vitest";
import { computeDiff } from "@/lib/diff";
import { loadAllPlans, loadTiers } from "@/lib/plans";
import type { Feature, Plan } from "@/lib/types";

const INTUNE_PLAN1_IDS = [
  "intune-mdm",
  "intune-compliance",
  "intune-config-profiles",
  "intune-mam",
  "intune-app-deployment",
  "intune-autopilot",
  "intune-update-management",
  "intune-remote-actions",
  "intune-endpoint-analytics",
] as const;

const WINDOWS_PARITY_IDS = [
  "windows-edition",
  "windows-avd",
  "windows-vda",
  "windows-universal-print",
  "windows-autopatch",
  "windows-bitlocker",
  "windows-applocker",
  "windows-credential-guard",
  "windows-app-guard",
] as const;

function feature(plan: Plan, id: string): Feature {
  const found = plan.features.find((f) => f.id === id);
  expect(found, `${plan.id} missing feature ${id}`).toBeDefined();
  return found!;
}

describe("Frontline and E1 licensing corrections (2026-09-01)", () => {
  const plans = loadAllPlans();
  const tiers = loadTiers();
  const f1 = plans.find((p) => p.id === "f1")!;
  const f3 = plans.find((p) => p.id === "f3")!;
  const e1 = plans.find((p) => p.id === "e1")!;
  const e3 = plans.find((p) => p.id === "e3")!;

  it("should load the four plans under test", () => {
    expect(f1).toBeDefined();
    expect(f3).toBeDefined();
    expect(e1).toBeDefined();
    expect(e3).toBeDefined();
  });

  describe("F1", () => {
    it("should record Exchange as not-included with a Teams-calendar-only note and no plan or _rank", () => {
      const row = feature(f1, "exchange-plan");
      expect(row.tier).toBe("not-included");
      expect(row.limits?.plan).toBeUndefined();
      expect(row.limits?._rank).toBeUndefined();
      expect(row.limits?.note).toBe(
        "Exchange Kiosk (K1) plan provisioned to enable Teams calendar only. No mailbox rights. Microsoft recommends disabling Outlook on the web for F1 users.",
      );
    });

    it("should keep Calendar included with a mailbox-not-licensed note", () => {
      const row = feature(f1, "email-calendar");
      expect(row.tier).toBe("standard");
      expect(row.limits?.note).toBe(
        "Included via the provisioned Exchange Kiosk plan. The mailbox itself is not licensed.",
      );
    });

    it("should drop public-folder and resource mailboxes", () => {
      expect(feature(f1, "public-folder-mailboxes").tier).toBe("not-included");
      expect(feature(f1, "resource-mailboxes").tier).toBe("not-included");
    });

    it("should mark Office for the Web as read-only", () => {
      const row = feature(f1, "office-web");
      expect(row.tier).toBe("read-only");
      expect(row.limits?.access).toBe(
        "Read files only. No create, edit or save rights.",
      );
    });

    it("should list Intune Plan 1, 2 GB OneDrive, SharePoint Kiosk, and no desktop Office", () => {
      for (const id of INTUNE_PLAN1_IDS) {
        expect(feature(f1, id).tier).toBe("plan1");
      }
      expect(feature(f1, "onedrive").tier).toBe("basic");
      expect(feature(f1, "onedrive").limits?.storage).toBe("2 GB");
      expect(feature(f1, "sharepoint-service-plan").tier).toBe("kiosk");
      expect(feature(f1, "sharepoint-service-plan").limits?.plan).toBe("Kiosk");
      expect(feature(f1, "sharepoint").tier).toBe("kiosk");
      expect(feature(f1, "sharepoint").limits?.storage).toBe(
        "1 TB (F-tier licences do not add per-user storage)",
      );
      expect(feature(f1, "office-desktop").tier).toBe("not-included");
    });

    it("should not invent Windows rows", () => {
      expect(f1.features.some((f) => f.id.startsWith("windows-"))).toBe(false);
    });

    it("should encode Azure Information Protection at plan1 with manual-labelling note", () => {
      const row = feature(f1, "azure-info-protection");
      expect(row.tier).toBe("plan1");
      expect(row.category).toBe("identity");
      expect(row.limits?._rank).toBe("1");
      expect(row.limits?.note).toBe(
        "Manual sensitivity labelling only. Automatic and policy-based labelling requires E5. At parity with E3 and Business Premium on this workload.",
      );
    });

    it("should mark built-in email security as not-included with no mailbox for EOP", () => {
      const row = feature(f1, "email-security-eop");
      expect(row.tier).toBe("not-included");
      expect(row.limits?._rank).toBeUndefined();
      expect(row.limits?.note).toBe(
        "Microsoft 365 F1 users hold no Exchange Online mailbox, so there is no mailbox for EOP to protect. Tenant-level mail flow protection is unaffected and continues to apply to mailboxes held by other licensed users.",
      );
    });
  });

  describe("F3", () => {
    it("should put Exchange and mailbox size on Kiosk with a Kiosk-level _rank below Plan 1", () => {
      const exchange = feature(f3, "exchange-plan");
      expect(exchange.tier).toBe("kiosk");
      expect(exchange.limits?.plan).toBe("Kiosk");
      expect(exchange.limits?._rank).toBe("0");
      expect(feature(f3, "mailbox-size").tier).toBe("kiosk");
      expect(feature(f3, "mailbox-size").limits?.mailboxSize).toBe("2 GB");
    });

    it("should exclude archive, public-folder, and inactive mailboxes", () => {
      const archive = feature(f3, "archive-mailbox");
      expect(archive.tier).toBe("not-included");
      expect(archive.limits?.archiveMailbox).toBe(
        "Not included. Available only via the Exchange Online Archiving add-on.",
      );
      expect(feature(f3, "public-folder-mailboxes").tier).toBe("not-included");
      expect(feature(f3, "inactive-mailboxes").tier).toBe("not-included");
      expect(feature(f3, "resource-mailboxes").tier).toBe("standard");
    });

    it("should use the flat F-tier SharePoint pool and declare the Kiosk service plan", () => {
      expect(feature(f3, "sharepoint").tier).toBe("kiosk");
      expect(feature(f3, "sharepoint").limits?.storage).toBe(
        "1 TB (F-tier licences do not add per-user storage)",
      );
      expect(feature(f3, "sharepoint-service-plan").tier).toBe("kiosk");
      expect(feature(f3, "sharepoint-service-plan").limits?.plan).toBe("Kiosk");
      expect(feature(f3, "office-desktop").tier).toBe("not-included");
    });

    it("should grant Windows Enterprise E3 parity except LTSC and Windows 365", () => {
      for (const id of WINDOWS_PARITY_IDS) {
        expect(feature(f3, id).tier, id).toBe("plan2");
      }
      expect(feature(f3, "windows-edition").limits?.edition).toBe(
        "Windows 11 Enterprise",
      );
      expect(feature(f3, "windows-edition").limits?.note).toMatch(
        /WIN10_ENT_LOC_F1/,
      );
      expect(feature(f3, "windows-universal-print").limits?.jobs).toBe(
        "100 print jobs/user/month",
      );
      expect(feature(f3, "windows-autopatch").limits?.note).toMatch(
        /Licensed and compliant on F3/,
      );
      expect(feature(f3, "windows-ltsc").tier).toBe("not-included");
      expect(feature(f3, "windows-ltsc").limits?.note).toBe(
        "Excluded Software Assurance use right on Microsoft 365 F3.",
      );
      expect(feature(f3, "windows-365").tier).toBe("addon");
    });

    it("should encode Azure Information Protection at plan1 with manual-labelling note", () => {
      const row = feature(f3, "azure-info-protection");
      expect(row.tier).toBe("plan1");
      expect(row.category).toBe("identity");
      expect(row.limits?._rank).toBe("1");
      expect(row.limits?.note).toBe(
        "Manual sensitivity labelling only. Automatic and policy-based labelling requires E5. At parity with E3 and Business Premium on this workload.",
      );
    });

    it("should keep built-in email security at standard", () => {
      const row = feature(f3, "email-security-eop");
      expect(row.tier).toBe("standard");
      expect(row.limits?._rank).toBeUndefined();
    });
  });

  describe("E1", () => {
    it("should use the same fixed archive phrasing as Business Basic", () => {
      const archive = feature(e1, "archive-mailbox");
      expect(archive.tier).toBe("plan1");
      expect(archive.limits?.archiveMailbox).toBe("50 GB (fixed, no auto-expand)");
    });
  });

  describe("comparison outcomes", () => {
    it("should not invent Intune or storage when moving F1 to F3", () => {
      const diff = computeDiff(f1, f3, tiers);
      for (const id of INTUNE_PLAN1_IDS) {
        expect(diff.features.find((f) => f.feature.id === id)?.status).toBe(
          "unchanged",
        );
      }
      expect(diff.features.find((f) => f.feature.id === "onedrive")?.status).toBe(
        "unchanged",
      );
      expect(diff.features.find((f) => f.feature.id === "sharepoint")?.status).toBe(
        "unchanged",
      );
      expect(
        diff.features.find((f) => f.feature.id === "sharepoint-service-plan")?.status,
      ).toBe("unchanged");
    });

    it("should show no Windows change from E3 to F3 except LTSC", () => {
      const diff = computeDiff(e3, f3, tiers);
      for (const id of WINDOWS_PARITY_IDS) {
        expect(
          diff.features.find((f) => f.feature.id === id)?.status,
          id,
        ).toBe("unchanged");
      }
      expect(diff.features.find((f) => f.feature.id === "windows-365")?.status).toBe(
        "unchanged",
      );
      expect(diff.features.find((f) => f.feature.id === "windows-ltsc")?.status).toBe(
        "lost",
      );
    });

    it("should downgrade Exchange Plan 1/Plan 2 to F3 Kiosk", () => {
      const e1Diff = computeDiff(e1, f3, tiers);
      const e3Diff = computeDiff(e3, f3, tiers);
      expect(
        e1Diff.features.find((f) => f.feature.id === "exchange-plan")?.status,
      ).toBe("downgraded");
      expect(
        e3Diff.features.find((f) => f.feature.id === "exchange-plan")?.status,
      ).toBe("downgraded");
    });

    it("should upgrade Office for the Web from F1 read-only to F3", () => {
      const diff = computeDiff(f1, f3, tiers);
      expect(diff.features.find((f) => f.feature.id === "office-web")?.status).toBe(
        "upgraded",
      );
    });

    it("should downgrade SharePoint Plan 1 to F3 Kiosk", () => {
      const diff = computeDiff(e1, f3, tiers);
      expect(
        diff.features.find((f) => f.feature.id === "sharepoint-service-plan")?.status,
      ).toBe("downgraded");
      expect(diff.features.find((f) => f.feature.id === "sharepoint")?.status).toBe(
        "downgraded",
      );
    });

    it("should upgrade Windows edition from Business Premium to E3", () => {
      const businessPremium = plans.find((p) => p.id === "business-premium")!;
      const diff = computeDiff(businessPremium, e3, tiers);
      expect(
        diff.features.find((f) => f.feature.id === "windows-edition")?.status,
      ).toBe("upgraded");
    });

    it("should report no change on Azure Information Protection from E3 to F3", () => {
      const diff = computeDiff(e3, f3, tiers);
      expect(
        diff.features.find((f) => f.feature.id === "azure-info-protection")?.status,
      ).toBe("unchanged");
    });

    it("should report built-in email security as lost from E3 to F1", () => {
      const diff = computeDiff(e3, f1, tiers);
      expect(
        diff.features.find((f) => f.feature.id === "email-security-eop")?.status,
      ).toBe("lost");
    });
  });
});
