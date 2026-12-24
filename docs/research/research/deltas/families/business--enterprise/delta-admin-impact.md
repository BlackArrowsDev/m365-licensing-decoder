---
delta_type: family
from_key: business
to_key: enterprise
source_files:
  - research/taxonomy/bundle-families.md
  - research/taxonomy/bundle-level-features.md
  - research/taxonomy/prerequisite-patterns.md
status: validated
validated_by: maintainer (sign-off 2026-06-23)
validated: 2026-06-23
created: 2026-06-23
reverify_after: 2026-12-23
---

# Admin impact: Business -> Enterprise family delta

Covers only the family-level items. Plan-tier admin impact (Entra P1->P2 PIM/Identity Protection, Exchange P1->P2, MDE P1->P2, etc.) is in the respective plan deltas.

## Prerequisites / migration blockers (resolve first)

1. **Windows Enterprise OS features require the device to run Enterprise edition — license alone is insufficient.** Credential Guard, Personal Data Encryption, Windows Experience customization, and Organizational messages do not activate on a Pro/Business device just because the user holds `WIN10_PRO_ENT_SUB`. The device must be stepped up to and running Windows 10/11 Enterprise edition. Plan subscription activation (silent edition upgrade on Entra sign-in; no reboot) for the in-scope devices. See [[prerequisite-patterns]] §"OS edition / version prerequisite." Treat any "unlocks Enterprise security features" expectation as blocked until devices are confirmed on Enterprise edition.
2. **Personal Data Encryption stacked prerequisites.** PDE additionally requires: Windows 11 22H2+ (24H2+ for known-folder PDE), device Entra joined or Entra hybrid joined (domain-joined unsupported), Windows Hello for Business sign-in, and ARSO disabled. Password or FIDO2-key sign-in cannot access PDE-protected content. Confirm the device + identity baseline before promising PDE.
3. **Credential Guard application-compatibility gate.** Enabling Credential Guard blocks Kerberos DES, Kerberos unconstrained delegation, Kerberos TGT extraction, and NTLMv1; it weakens scenarios needing Digest auth, CredSSP, MS-CHAPv2, or credential delegation. Inventory and test legacy auth dependencies before enabling. Do not enable on domain controllers or Exchange Server.
4. **Autopatch support requests require the Autopatch entitlement to exist first.** The support-request feature is E3+/F3 only, but it sits on top of the base Autopatch entitlement. If the Business source is Basic/Standard (no Intune, no Autopatch entitlement), the Autopatch base entitlement and its device-side prerequisites must be satisfied as part of the transition before support requests are usable — Intune-enrolled, Entra joined or hybrid joined (Entra *registered* devices are unsupported), corporate-owned, supported edition (Pro/Enterprise/Education/Pro Education/Pro for Workstations, 1709+). See `research/deltas/bundle-features/none--wufb-deployment-service/` and [[prerequisite-patterns]] §Autopatch.
5. **Seat-cap removal is not a feature toggle.** Crossing the 300-seat ceiling is the licensing transaction itself (move to Enterprise SKUs). There is no in-place "raise the cap" within the Business family; the org must subscribe to Enterprise plans. Plan license reassignment / co-existence during migration.

## Reports to run before the transition

- **Windows edition + version inventory** — which devices are on Pro vs. Business vs. Enterprise, and which are on Windows 11 22H2/24H2 (PDE gate). Identifies which devices will actually benefit from the Enterprise step-up.
- **Device join-state report** — Entra joined / hybrid joined / Entra registered / domain joined. Entra-registered and domain-joined states block PDE and (registered) Autopatch.
- **Legacy authentication dependency report** — services relying on NTLMv1 / unconstrained delegation / Digest / CredSSP that Credential Guard will break.
- **Provisioned-seat count across the Business family** — confirm proximity to the 300 combined cap to validate the structural driver for the move.
- **Autopatch entitlement/enrollment state** (if source includes Autopatch) — current registration and readiness, to confirm support-request access post-transition.

## Configuration steps after the transition

| Step | Action | Source |
|---|---|---|
| Windows subscription activation | Confirm eligible devices step up to Windows 10/11 Enterprise on Entra sign-in (silent, no reboot). Verify edition reports as Enterprise. | https://learn.microsoft.com/windows/deployment/windows-subscription-activation |
| Enable Credential Guard | Roll out via Intune/Group Policy after legacy-auth testing; validate VBS/UEFI/TPM prerequisites. | https://learn.microsoft.com/windows/security/identity-protection/credential-guard/configure |
| Enable Personal Data Encryption | Configure PDE policy via Intune for Win11 22H2+/24H2 Entra-joined, Windows Hello devices. | https://learn.microsoft.com/windows/security/operating-system-security/data-protection/personal-data-encryption/ |
| Windows Experience customization / Organizational messages | Configure Experience CSP lockdown / Shell Launcher and Intune Organizational messages as needed. | https://learn.microsoft.com/windows/whats-new/windows-licensing |
| Autopatch support requests | Confirm support-request access in Intune admin center > Troubleshooting + support > Help and support > Windows Autopatch (E3+/F3 only). | https://learn.microsoft.com/windows/deployment/windows-autopatch/manage/windows-autopatch-support-request |

## Downgrade note (Enterprise -> Business)

- **Windows edition step-down.** On loss of `WIN10_PRO_ENT_SUB`, devices revert toward Pro per subscription-activation grace behavior; Enterprise-gated features (Credential Guard, PDE, Experience customization, Organizational messages) stop being entitled. PDE-encrypted content tied to Windows Hello becomes a data-access risk if the feature is removed without decrypting first — treat PDE removal as **destructive** and plan decryption ahead of the step-down (see delta-user-impact.md).
- **Seat cap re-imposed.** Moving back into the Business family re-imposes the 300 combined cap; an org over 300 seats cannot land in the Business family.
- **Autopatch support requests lost** if dropping below E3+/F3 (base Autopatch may remain if landing on Business Premium).

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Windows Enterprise gates Credential Guard / PDE / Experience customization / Organizational messages; Pro features list | https://learn.microsoft.com/windows/whats-new/windows-licensing#use-a-windows-pro-device-with-the-windows-enterprise-user-subscription-license | 2026-06-23 |
| Subscription activation: silent edition upgrade on Entra sign-in, no reboot | https://learn.microsoft.com/windows/deployment/windows-subscription-activation#benefits | 2026-06-23 |
| PDE prerequisites: Win11 22H2+/24H2, Entra join/hybrid join, Windows Hello, ARSO disabled; password/FIDO2 cannot access PDE content | https://learn.microsoft.com/windows/security/operating-system-security/data-protection/personal-data-encryption/ | 2026-06-23 |
| Credential Guard breaks Kerberos DES / unconstrained delegation / TGT extraction / NTLMv1; exposes Digest/CredSSP/MS-CHAPv2; not on DC/Exchange | https://learn.microsoft.com/windows/security/identity-protection/credential-guard/ | 2026-06-23 |
| Autopatch device prerequisites: Intune-enrolled, Entra/hybrid joined (Entra registered unsupported), corporate-owned, supported editions 1709+ | https://learn.microsoft.com/windows/deployment/windows-autopatch/prepare/windows-autopatch-prerequisites | 2026-06-23 |
| Autopatch support requests E3+/F3 only; submit via Intune admin center | https://learn.microsoft.com/windows/deployment/windows-autopatch/manage/windows-autopatch-support-request | 2026-06-23 |
| Business 300 combined cap vs. Enterprise unlimited | https://learn.microsoft.com/office365/servicedescriptions/office-365-platform-service-description/office-365-plan-options#service-families-and-plans | 2026-06-23 |

*Created 2026-06-23. Validated 2026-06-23 (maintainer sign-off). Re-verify after 2026-12-23.*
