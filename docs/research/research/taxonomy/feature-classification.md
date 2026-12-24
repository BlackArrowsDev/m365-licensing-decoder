# Feature Classification

**Purpose:** Define how every feature in this project is classified along the user-facing / admin-facing dimension. The web application surfaces user impact and IT admin impact separately for any bundle transition, so each feature must carry one of three classifications. This file is the authoritative reference for that classification; plan, bundle, and delta research all cite it.

**Status:** Taxonomy — methodology document. Examples are sourced; the classification scheme itself is a project convention, not a Microsoft construct.

---

## Classifications

### user-facing

A feature whose presence, absence, or change is directly perceptible to an end user in the course of normal work, without administrative tooling. The user sees a capability appear or disappear, a limit they hit, or a behavior that changes in an app they use.

Test: *Would a non-admin employee notice this change on their own?*

Examples:
- Mailbox storage quota (50 GB on Exchange Online Plan 1 vs. 100 GB on Plan 2). A user hitting the cap experiences send/receive failures.
- Outlook for Windows / Outlook for Mac desktop client access. A user either can or cannot use the installed desktop client.
- Microsoft 365 desktop client apps (Word, Excel, PowerPoint installed locally) vs. web-only apps.
- Frontline (F-tier) limits: 2 GB Exchange mailbox on F3 vs. **no usable mailbox** on F1 (Exchange Kiosk provisioned for Teams calendar only); 2 GB OneDrive; Office for the web/mobile **edit** (F3) vs. **read-only** (F1); mobile apps limited to screens < 10.9". Each is directly perceptible to the frontline worker.

### admin-facing

A feature exercised through an administrative surface (Microsoft 365 admin center, Exchange admin center, Intune admin center, Entra admin center, PowerShell) that does not, by itself, change what an end user sees. The capability is configuration, governance, reporting, or control.

Test: *Is this feature only meaningful to someone holding an admin role?*

Examples:
- In-Place Hold / Litigation Hold (Exchange Online Plan 2; not in Plan 1). Configured by an admin; the user is unaware.
- Role-based permissions, role groups, role assignment policies.
- Microsoft Purview eDiscovery content search.
- Conditional Access policies (Entra ID P1). The admin authors the policy; see [[prerequisite-patterns]].
- Kiosk mode / Managed Home Screen configuration (Intune). Admin locks a shared/dedicated device to one or many apps; classified admin-facing as configuration. The resulting locked experience the user sees is captured as the device-model consequence, not a licensed feature. See [[prerequisite-patterns]].

### both

A feature that has an administrative configuration surface and a distinct, perceptible end-user consequence. These must be documented along both dimensions in delta research — the admin-impact and user-impact files each describe their respective side.

Test: *Does an admin configure it AND does a user feel the result?*

Examples:
- Microsoft Purview Data Loss Prevention (Exchange Online Plan 2 / Business Premium / E3+). Admin authors policy; user is blocked or warned when sharing sensitive content.
- Microsoft Purview Message Encryption. Admin enables; user encounters encrypted-mail send/read flows.
- Auto-expanding archiving. Admin enables; user gains effectively unbounded archive (up to 1.5 TB) vs. a fixed 50 GB archive on Plan 1.
- Shared device sign-in / single sign-out (Entra shared device mode). Admin enables SDM via MDM; the frontline user experiences a distinct shift workflow — single-gesture sign-in "making the device theirs," device-wide sign-out that purges cached data, and (Outlook) no offline use. Both an admin-configured capability and a perceptible user experience. Classified **both**. See [[prerequisite-patterns]].
- Microsoft Entra Application Proxy (Entra ID P1+). Admin installs connectors and publishes on-premises web apps; user gains or loses remote access to those apps without a VPN, changing how they connect and authenticate. Classified **both** per the 2026-06-17 decision (maintainer); see `docs/decisions/2026-06-17-composition-keys-and-delta-naming.md`, [[prerequisite-patterns]], and the `entra-id-free--entra-id-p1` delta.
- Microsoft 365 Copilot Chat (July 2026 all-suite baseline). Admin gets the **Copilot Chat usage report** (M365 admin center); the user gets **web-grounded** chat with open-content awareness in Outlook/Teams + Word/Excel/PowerPoint agents. **NOT grounded in organizational data** (that grounding is the paid Microsoft 365 Copilot). Classified **both**. Because it is present on every in-scope suite it is a **net-zero baseline** (contributes nothing to inter-bundle deltas) — see [[bundle-level-features]]. Staged 2026-07-09; wording corrected on the 2026-07-16 re-verify ("enterprise-data" and "Analytics" were overstated); still pending sign-off.

---

## Classification rules

1. Default to **both** only when a genuine, separable user consequence exists. Do not inflate admin-only governance features to **both** because a user is theoretically affected downstream.
2. A limit or threshold (see [[bundle-level-features]] and CLAUDE.md "Limits and thresholds are features") is classified by who encounters it. A mailbox quota is user-facing; a tenant-wide public folder mailbox cap is admin-facing.
3. Prerequisites are not features and are not classified here. They are migration blockers; see [[prerequisite-patterns]].
4. When a feature's classification is genuinely ambiguous, flag it in the plan/delta file rather than guessing. Do not infer.

---

## Citations

| Claim | Source | Accessed |
|---|---|---|
| Exchange Online Plan 1 user mailbox 50 GB; Plan 2 100 GB | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-limits#mailbox-storage-limits | 2026-05-28 |
| In-Place/Litigation Hold, DLP, Archiving are Plan 2 / Business Premium / E3+ (not Plan 1) | https://learn.microsoft.com/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description#feature-availability-including-standalone-plans | 2026-05-28 |
| Conditional Access requires Entra ID P1 | https://learn.microsoft.com/entra/identity/conditional-access/overview#license-requirements | 2026-05-28 |
| Application Proxy requires Entra ID P1/P2 (classified **both** per 2026-06-17 decision) | https://learn.microsoft.com/entra/fundamentals/licensing | 2026-06-15 |
| F3 2 GB mailbox / F1 no mailbox rights; F3 web+mobile edit / F1 read-only; 2 GB OneDrive; mobile < 10.9" | https://learn.microsoft.com/microsoft-365/frontline/switch-from-enterprise-to-frontline | 2026-07-05 |
| Shared device mode admin config + user shift sign-in/sign-out experience (data purge, no offline) | https://learn.microsoft.com/exchange/clients-and-mobile-in-exchange-online/outlook-for-ios-and-android/setup-with-modern-authentication#shared-device-mode-in-outlook-for-ios-and-android | 2026-07-05 |
| Kiosk mode configured in Intune (admin-facing) | https://learn.microsoft.com/intune/device-configuration/templates/configure-kiosk | 2026-07-05 |

*Created 2026-05-28. App Proxy "both" example added 2026-06-24 (propagating 2026-06-17 decision). Frontline examples added 2026-07-05. Re-verify Microsoft sources after 2026-11-28 (6-month rule).*
