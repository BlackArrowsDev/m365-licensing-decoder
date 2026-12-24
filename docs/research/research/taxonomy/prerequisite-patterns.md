# Prerequisite Patterns

**Purpose:** Catalog the recurring dependency patterns that act as **migration blockers** in bundle transitions. A prerequisite is a tenant-wide or per-user condition that must be satisfied before a feature can be enabled or before a transition delivers its intended capability. In delta-admin-impact.md files these are listed first, before reports and config steps (CLAUDE.md: "Prerequisites are migration blockers").

**Status:** Taxonomy. Each pattern is sourced. This catalog is referenced when authoring any delta-admin-impact.md.

---

## Pattern: per-user license floor for a tenant feature

The defining MSP trap: a feature is "available" in a bundle, but enabling it tenant-wide requires **every affected user** to hold the qualifying license. Mixed licensing creates a compliance violation, not a soft warning.

### Conditional Access requires Microsoft Entra ID P1 (per user)

- Conditional Access requires Microsoft Entra ID P1 licenses. Every user in scope of a CA policy must be licensed for Entra ID P1.
- Business Premium and M365 E3 include Entra ID P1; M365 E5 includes Entra ID P2. So a tenant on Business Basic/Standard or Office 365 E1/E3/E5 (without the M365 security layer) does **not** universally carry P1.
- Blocker manifestation: enabling CA in a tenant where some users lack P1 is a licensing compliance violation. This is a hard blocker in any delta that introduces or relies on Conditional Access.
- Graceful degradation: when CA licenses expire, existing policies are not auto-disabled or deleted — they can be viewed and deleted but not updated. Relevant to downgrade transitions.
- Risk-based CA policies (sign-in risk, user risk) require **Entra ID P2** (Identity Protection), a higher floor than baseline CA.

### Windows Autopatch / WUfB deployment service requires Intune + Entra ID P1 + an Autopatch-bearing license (per user)

- Managed Windows update orchestration (the WUfB deployment service, delivered through Windows Autopatch) requires, per in-scope user/device: **Microsoft Intune**, **Microsoft Entra ID P1 or P2**, and a license carrying the **Autopatch entitlement** (Microsoft 365 Business Premium, A3/A5, E3/E5, **F3**, or Windows VDA E3/E5). Business Premium and M365 E3 carry all three; E5 carries Intune + Entra ID P2. **Microsoft 365 F3 carries the Autopatch entitlement** (via its Windows Enterprise E3 / suite entitlement) with the **full** feature set incl. the E3+/F3-only "Submit support requests" feature — confirmed across every Autopatch service surface 2026-07-05; see docs/decisions/2026-07-05 for the resolution of the lone contradicting commercial-licensing bullet. **Microsoft 365 F1 does NOT** carry the Autopatch entitlement (no Windows Enterprise E3; absent from every Autopatch license list) — F1 Windows devices needing Autopatch are non-compliant on F1 alone.
- Business family scope: only **Business Premium** carries the Autopatch entitlement — Business Basic/Standard do not, and they also lack Intune (Basic Mobility & Security instead). So the capability is wholly absent below Premium (`none`), not merely degraded.
- Blocker manifestation: if any required license expires, Autopatch raises a critical **"Maintain tenant access"** action and marks the Autopatch portion of the tenant **inactive** (minimal feature access) until renewed. Mixed/unlicensed users in scope are a compliance gap, not a soft warning.
- Device-side gate (distinct from the per-user floor): devices must be **Intune-enrolled and Entra joined or hybrid joined**. **Entra *registered* devices are unsupported** for Autopatch-backed policies (feature/quality/driver updates) — they fall back to Windows Update client / update ring policies only. Devices must also be corporate-owned (BYOD blocked) and on a supported edition (Pro/Enterprise/Education/Pro Education/Pro for Workstations, 1709+).
- Feature-entitlement ceiling within the floor: **Support requests** inside Autopatch are entitled to **E3+/F3 only** — not Business Premium or A3+. This is a Business → Enterprise differentiator, not a blocker.

### Risk-based / PIM / access reviews require Microsoft Entra ID P2 (per user)

- Identity Protection risk-based Conditional Access, Privileged Identity Management, and access reviews are P2 features. Moving from a P1-bearing bundle (Business Premium, M365 E3) to a P2-bearing bundle (M365 E5) is what unlocks these. Document in the Entra ID P1→P2 plan delta when created.

---

## Pattern: feature requires multiple co-held licenses (stacked prerequisite)

A capability requires more than one license to be held simultaneously by the same user.

### Windows 365 Flex / Reserve (illustrative stacked prerequisite)

Each user must be licensed for **all three**: Windows 11/10 Enterprise **and** Microsoft Intune **and** Microsoft Entra ID P1. These three are bundled together in M365 E3, E5, F3, A3, A5, and Business Premium. The pattern matters because it shows entitlements that look bundle-level (see [[bundle-level-features]]) actually decompose into a stack of three per-user prerequisites — any one missing blocks the scenario.

---

## Pattern: OS edition / version prerequisite

A feature requires a specific Windows edition or feature-update level on the device, independent of user licensing.

### Windows Enterprise edition gates OS features

Credential Guard, Personal Data Encryption, Windows Experience customization, and Organizational messages require **Windows Enterprise edition** (not Pro), even though the entitlement to step up to Enterprise is licensed per user. Direct Access, Modern BitLocker Management, Autopatch, Universal Print, and subscription activation function on Pro. When a transition is sold as "unlocks Enterprise security features," the device must actually run Enterprise edition — the license alone is necessary but not sufficient.

---

## Pattern: add-on required despite apparent inclusion

A capability the user assumes is included actually requires a separate add-on at the lower tier.

### Exchange Online Plan 1 archiving requires an add-on

Exchange Online Plan 1 does **not** include auto-expanding archiving. The archive mailbox is fixed at 50 GB. Auto-expanding archive (up to 1.5 TB), litigation hold on the archive, and similar require either Exchange Online Plan 2 or Exchange Online Plan 1 **plus** the Exchange Online Archiving add-on. Relevant to any delta touching Exchange tier. See research/plans/exchange-online-plan-1.md.

---

## Pattern: Frontline shared-device and kiosk device models (added 2026-07-05)

The Frontline-defining deployment paradigm. These are the device models the app must reason about for any transition into or out of the Frontline family.

### Frontline Worker use rights — per-user assignment eligibility (licensing compliance)

- An F1/F3 (or Office 365 F3) license may be assigned **only** to a user who meets **one or more**: primary device with a single integrated screen **< 10.9"**; shares a primary work device with other F-licensed users; other F-licensed users also use the device as their primary device; or any software/service on the shared device requires the device/user to be licensed for it.
- Blocker manifestation: assigning F licenses to standard information workers (desk-based, large-screen, non-shared) violates the Frontline Worker use rights. This is a licensing-compliance constraint, not a soft guideline. It governs *who* may hold the license and is the Frontline analogue of the Business 300-seat cap. See [[bundle-families]].

### Shared device mode (SDM) — Microsoft Entra ID feature, per-scenario prerequisites

- SDM is a **Microsoft Entra ID** capability (F1/F3 include Entra ID P1, so the identity floor is met). It configures an **Android 8.0+ / iOS / iPadOS** device for device-wide single sign-on and single sign-out across supporting apps.
- Hard prerequisites: apps must **support SDM** (Microsoft: Teams, Outlook, Viva Engage, Power Apps, Microsoft 365, Power BI Mobile, Edge, Managed Home Screen); apps must be **single-account** (multi-account apps are unsupported); **only Microsoft Entra work accounts** (no personal accounts); an **MDM** (Intune or third-party) is required for zero-touch provisioning and pushes the Microsoft Authenticator app / "Shared Mode" flag.
- Behavior gates (user-impact-relevant): Outlook in SDM has **no offline support** and **purges cached data at sign-out**; only one user session at a time. Apps that do **not** support SDM do not get SSO/SSO-out and can leak data between shift users — a reason to pair SDM with app protection policies.
- Entra SDM is **not supported together with Shared iPad (Intune)** on the same iPad — pick one.
- Where SDM is used to satisfy compliance on shared devices, **Conditional Access** can be targeted at shared devices — which reintroduces the CA → Entra ID P1 per-user floor (met by F1/F3). See the Conditional Access pattern above.

### Kiosk mode — Microsoft Intune device configuration

- Kiosk (single-app or multi-app) is an **Intune device-configuration** capability (F1/F3 include Intune Plan 1, so the management floor is met). Delivered via kiosk profiles (Windows), dedicated-device + Managed Home Screen (Android Enterprise), or device restriction profiles (iOS/iPadOS). One kiosk profile per device.
- Microsoft guidance: **kiosk device deployments are not recommended** for frontline because they don't allow user auditing or user-based security (e.g., MFA); shared-device and BYOD models are preferred. Relevant when the app characterizes a "kiosk" transition as a capability vs. a security trade-off.
- Kiosk mode itself is **not license-gated beyond Intune**; it is configuration. Per the 2026-07-05 scope decision, shared-device sign-in and kiosk are modeled as **family-level Frontline features + this prerequisite pattern**, not as component-plan features.

### F5 Security base-composition prerequisite (absent workloads at the F3 base)

- The Frontline base (F1/F3) includes **Cloud App Discovery** (`ADALLOM_S_DISCOVERY`) but **no Defender for Endpoint, no Defender for Office 365, and no Defender for Identity**. The **F5 Security** add-on is what introduces MDE (P2), MDO P1+P2, MDCA (full), Defender for Identity, M365 Defender (XDR), and Entra ID P2.
- Blocker manifestation: any Frontline transition sold as "adds endpoint/email/identity threat protection" requires the F5 Security add-on (or F5 Security + Compliance) on an F base — it is **not** present in F1/F3 alone. Mirrors the Business Premium → Defender Suite bridge (docs/decisions/2026-06-24).

### Teams Phone for Frontline — add-on requires an F base

- **Teams Phone Standard for Frontline Workers** (`MCOEV`) can be assigned **only** to users licensed with Microsoft 365 F1/F3 or Office 365 F3. PSTN calling still requires a separate connectivity option (Calling Plan / Operator Connect / Direct Routing). Base-license prerequisite; blocks if the user is not on an F (or O365 F3) base.

---

## Rules

1. Every prerequisite entry states: the condition, who/what must satisfy it, how the blocker manifests if unmet, and the source.
2. In delta-admin-impact.md, prerequisites are ordered blockers-first. A prerequisite is never a footnote.
3. Distinguish per-user license floors (compliance risk if mixed) from device/edition prerequisites (technical gate) from add-on requirements (purchasing gate).
4. Never infer a prerequisite. If a source does not state it, flag it.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Conditional Access requires Entra ID P1; Business Premium also has CA; risk-based requires P2; expired-license graceful state | https://learn.microsoft.com/entra/identity/conditional-access/overview#license-requirements | 2026-05-28 |
| Entra licensing: CA = P1, risk-based = P2 (Identity Protection) | https://learn.microsoft.com/entra/fundamentals/licensing | 2026-05-28 |
| EMS E3 / M365 E3 / Business Premium include Entra ID P1; EMS E5 / M365 E5 include Entra ID P2 | https://learn.microsoft.com/entra/identity/authentication/concept-mfa-licensing#available-versions-of-microsoft-entra-multifactor-authentication | 2026-05-28 |
| Windows 365 Flex/Reserve require Windows Enterprise + Intune + Entra ID P1 per user | https://learn.microsoft.com/windows-365/enterprise/windows-365-flex-license | 2026-05-28 |
| Windows Enterprise edition gates Credential Guard / PDE / Experience customization / Organizational messages | https://learn.microsoft.com/windows/whats-new/windows-licensing | 2026-05-28 |
| Exchange Online Plan 1 archive fixed 50 GB; auto-expand requires Plan 2 or P1 + Archiving add-on | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-05-28 |
| Windows Autopatch requires Entra ID P1/P2 + Intune + Autopatch-bearing license; Intune enrollment + Entra/hybrid join (Entra registered unsupported); corporate-owned + supported editions | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites | 2026-06-18 |
| Autopatch licenses incl. Business Premium, A3/A5, E3/E5, F3, VDA E3/E5; Support requests E3+/F3 only | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#licenses-and-entitlements | 2026-06-18 |
| Expired-license critical "Maintain tenant access" action marks Autopatch tenant inactive | https://learn.microsoft.com/windows/deployment/windows-autopatch/monitor/windows-autopatch-maintain-environment | 2026-06-18 |
| Frontline Worker use rights: F license assignable only to users meeting screen < 10.9" / shared-device criteria | https://learn.microsoft.com/microsoftteams/teams-add-on-licensing/microsoft-teams-add-on-licensing#teams-phone-with-pstn-connectivity-licenses | 2026-07-05 |
| Shared device mode is an Entra ID feature (Android 8.0+/iOS/iPadOS); supported apps; single-account only; Entra work accounts only; MDM-provisioned; CA targeting on shared devices | https://learn.microsoft.com/entra/identity-platform/msal-shared-devices | 2026-07-05 |
| SDM supported Microsoft apps (Teams, Outlook, Viva Engage, Power Apps, M365, Power BI, Edge, Managed Home Screen); third-party MDM support | https://learn.microsoft.com/entra/msal/android/shared-devices | 2026-07-05 |
| Outlook SDM: no offline support, data purged at sign-out, one user at a time, no personal accounts | https://learn.microsoft.com/exchange/clients-and-mobile-in-exchange-online/outlook-for-ios-and-android/setup-with-modern-authentication#shared-device-mode-in-outlook-for-ios-and-android | 2026-07-05 |
| Entra SDM not supported with Shared iPad in Intune | https://learn.microsoft.com/intune/solutions/frontline-worker/ios-ipados#shared-ipad-vs-microsoft-entra-shared-device-mode | 2026-07-05 |
| Kiosk deployments not recommended (no user auditing/MFA); shared devices + BYOD preferred; kiosk via Intune profiles | https://learn.microsoft.com/microsoft-365/frontline/flw-devices | 2026-07-05 |
| Kiosk mode configured via Intune device-configuration/kiosk profiles (Windows/Android/iOS); one kiosk profile per device | https://learn.microsoft.com/intune/device-configuration/templates/configure-kiosk | 2026-07-05 |
| Teams Phone Standard for Frontline Workers requires M365 F1/F3 or O365 F3 base; PSTN connectivity separate | https://learn.microsoft.com/microsoftteams/teams-phone-licensing | 2026-07-05 |
| Defender for Identity included in F5 Security (not F1/F3 base) | https://learn.microsoft.com/office365/servicedescriptions/microsoft-365-service-descriptions/microsoft-365-tenantlevel-services-licensing-guidance/microsoft-defender-service-description#microsoft-defender-for-identity | 2026-07-05 |
| Autopatch licenses: F3 IS eligible ("Windows 10/11 Enterprise E3 or E5 included in Microsoft 365 F3, E3, or E5"); F3 full feature entitlement incl. support requests (E3+/F3 only) | https://learn.microsoft.com/windows/deployment/windows-autopatch/overview/windows-autopatch-overview#features-and-capabilities | 2026-07-05 |
| Autopatch prerequisites licenses-and-entitlements: F3 column ✔️ across all feature groups | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites#licenses-and-entitlements | 2026-07-05 |

*Created 2026-05-28. Re-verify Microsoft sources after 2026-11-28 (6-month rule); WUfB/Autopatch entry added 2026-06-18, re-verify after 2026-12-18. Frontline shared-device/kiosk patterns added 2026-07-05, re-verify after 2027-01-05.*
