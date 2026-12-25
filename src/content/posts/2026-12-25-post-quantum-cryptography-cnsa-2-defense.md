---
layout: post
title: "Post-Quantum Cryptography in Defense Delivery: Preparing PKI, CI/CD, and Tactical Links for CNSA 2.0"
subtitle: "Why the January 1, 2027 CNSA 2.0 acquisition gate turns quantum readiness from a research topic into a DevSecOps engineering problem — and how to migrate signing pipelines, certificate chains, and constrained links without breaking production"
date: 2026-12-25
last-updated: 2026-12-25
category: cybersecurity
series: "Secure Delivery"
summary: "A practical engineering guide to NSA CNSA 2.0 in defense software delivery — covering ML-KEM-1024, ML-DSA-87, LMS/XMSS firmware signing traps, Cryptographic Bills of Materials (CBOMs), certificate bloat on tactical links, and wiring crypto-agility into Continuous ATO."
featured: true
share-img: /assets/img/hero/hero-pqc-cnsa-2.png
tags: [cybersecurity, pqc, cnsa-2-0, devsecops, defense, dod, nist, pki, cicd, zero-trust, compliance, cato]
---

<figure class="post-figure">
  <img src="/assets/img/hero/hero-pqc-cnsa-2.png" alt="CNSA 2.0 cryptographic transition console displaying CBOM algorithm inventory, tactical link TLS handshake telemetry, ML-DSA-87 CI/CD artifact signing pipeline, and 2027-2031 compliance milestones">
  <figcaption>CRYPTO_POSTURE: CNSA_2.0_TRANSITION — KEM: ML-KEM-1024 — SIG: ML-DSA-87 / LMS — ACQUISITION_GATE: 2027-01-01</figcaption>
</figure>

**The Big Picture:** For a decade, post-quantum cryptography (PQC) lived in research papers and multi-year roadmaps. That buffer is gone. Under Committee on National Security Systems Policy 15 (CNSSP 15) and the [NSA Commercial National Security Algorithm Suite 2.0 (CNSA 2.0)](https://www.nsa.gov/resources/cnsa-suite/), **January 1, 2027** marks the procurement gate where new National Security System (NSS) acquisitions are expected to support CNSA 2.0 by default—backed by NSA's December 2026 advisory urging owners, operators, and vendors to accelerate transition immediately. For defense engineering teams, post-quantum readiness is no longer an abstract cryptographer's problem; it is a CI/CD, PKI, and network architecture engineering problem.

---

### Why It Matters

Quantum transition risk hits defense systems along two separate timelines, and teams routinely confuse them:

1. **Confidentiality ("Harvest Now, Decrypt Later"):** Adversaries can capture encrypted traffic today and store it until a cryptographically relevant quantum computer (CRQC) can break RSA or Elliptic Curve Diffie-Hellman (ECDH). Any mission, intelligence, or acquisition data with a 10-to-15-year classification shelf life is already exposed on the wire.
2. **Authenticity (Roots of Trust Outlive Hardware):** Signed firmware, bootloaders, and root certificates shipped into tactical hardware today must verify updates for a decade or more. If an embedded device ships in 2027 with only classical RSA/ECDSA verification baked into ROM, migrating it later means physically recalling or re-imaging the fleet.

### The Details

- **CNSA 2.0 is deliberately narrow and strict:** Unlike commercial tracks that default to NIST Level 3 (`ML-KEM-768`, `ML-DSA-65`) and permit `SLH-DSA`, CNSA 2.0 mandates Level 5 lattice algorithms (**ML-KEM-1024** and **ML-DSA-87**) alongside **LMS/XMSS** for software/firmware signing, **AES-256**, and **SHA-384/512**.
- **You cannot migrate what you cannot see:** Generating a machine-readable **Cryptographic Bill of Materials (CBOM)** alongside every [SBOM](/2026-06-20-sbom-dib-supply-chain/) in CI/CD is the only reliable way to expose hardcoded RSA keys, legacy TLS libraries, and transitive crypto dependencies.
- **Stateful signing keys break naive CI/CD pipelines:** Hash-based schemes like **LMS** and **XMSS** require strict monotonic index tracking; cloning a VM snapshot or running parallel ephemeral build runners with the same private key state catastrophically destroys signature security.
- **Post-quantum keys and signatures are an order of magnitude larger:** An `ML-DSA-87` certificate chain can swell from ~3 KB to over 20 KB, triggering MTU fragmentation, middlebox drops, and handshake stalls on [DDIL tactical links](/2026-08-08-tactical-edge-gitops-ddil/) unless tested under degraded network conditions.

---

## Go Deeper

### The CNSA 2.0 Algorithm Suite and Calendar

Following NIST's finalization of [FIPS 203 (ML-KEM)](https://csrc.nist.gov/pubs/fips/203/final) and [FIPS 204 (ML-DSA)](https://csrc.nist.gov/pubs/fips/204/final) and the NSA's [CNSA 2.0 FAQ (v2.2)](https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0__FAQ_v2.2.PDF), defense architects have a fixed, concrete target rather than moving draft algorithms:

| Cryptographic Function | Classical Algorithms Replaced | CNSA 2.0 Approved Algorithm | Standard |
| :--- | :--- | :--- | :--- |
| **Key Establishment** | RSA, DH, ECDH (P-384) | **ML-KEM-1024** | [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) |
| **Digital Signatures** | RSA, ECDSA (P-384) | **ML-DSA-87** | [NIST FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) |
| **Software & Firmware Signing** | RSA, ECDSA | **LMS / XMSS** (and **ML-DSA-87**) | [NIST SP 800-208](https://csrc.nist.gov/pubs/sp/800/208/final) / FIPS 204 |
| **Symmetric Encryption** | AES-128 / legacy ciphers | **AES-256** | FIPS 197 |
| **Cryptographic Hashing** | SHA-256 (for NSS) | **SHA-384** or **SHA-512** | FIPS 180-4 |

One nuance trips up commercial vendors entering the defense market: **FIPS 205 (SLH-DSA)** is NIST-approved for civilian federal systems, but **CNSA 2.0 does not approve SLH-DSA** for National Security Systems. Similarly, if your vendor ships `ML-KEM-768` or `ML-DSA-65` as its commercial default, it still fails CNSA 2.0 validation unless Level 5 (`ML-KEM-1024` / `ML-DSA-87`) is supported and selectable.

The calendar under CNSSP 15 compresses what many programs assumed was a 2035 horizon:

| Milestone | Target | Operational Meaning for Defense Programs |
| :--- | :--- | :--- |
| **2025 – 2026** | Software/firmware signing & networking preference | New software/firmware signing transitions to CNSA 2.0; NIAP Protection Profiles and CSfC capability packages add CNSA 2.0 requirements. |
| **Jan 1, 2027** | **New NSS Acquisition Gate** | New NSS acquisitions must be CNSA 2.0 compliant by default unless explicitly exempted. |
| **Dec 31, 2030** | Phase-out of non-compliant gear | Equipment and services unable to support CNSA 2.0 phased out; software/firmware signing and traditional networking (VPNs, routers) exclusively CNSA 2.0. |
| **Dec 31, 2031** | **Full NSS Mandate** | CNSA 2.0 algorithms mandated across NSS—covering identity, signatures, and encryption—ahead of the NSM-10 2035 ceiling. |

---

### Why Software and Firmware Signing Comes First

There is a practical engineering reason NSA placed software and firmware signing at the very front of the CNSA 2.0 queue: **the trust anchor must be upgraded before the rest of the system can safely upgrade itself.**

If you rely on an RSA-2048 code-signing root to push a future post-quantum TLS update to fielded platforms, an adversary with quantum capability could forge the update itself. Upgrading the signing pipeline first establishes a quantum-resistant root of trust for every container image, Helm chart, OS image, and firmware blob delivered afterward.

However, moving CI/CD signing pipelines to CNSA 2.0 introduces two specific operational hazards:

1. **The Stateful Hash-Based Signature Trap (LMS / XMSS):**
   LMS and XMSS ([NIST SP 800-208](https://csrc.nist.gov/pubs/sp/800/208/final)) are fast to verify and tiny to embed in constrained bootloaders, which makes them attractive for firmware signing. But every private key has a finite tree of one-time leaf keys. **Reusing a single leaf index breaks the entire scheme.** You must never store an LMS/XMSS private key in a standard file-backed secret store, replicate it across active-active clusters, or restore a VM snapshot containing key state. Stateful keys belong strictly inside FIPS 140-3 validated Hardware Security Modules (HSMs) that enforce monotonic counter state in hardware.
2. **Stateless Signing for High-Velocity CI/CD (ML-DSA-87):**
   For high-frequency container builds, OCI bundles, and [Sigstore](https://www.sigstore.dev/) / Cosign artifact attestations where ephemeral build runners sign thousands of artifacts per week, stateless **ML-DSA-87** (backed by short-lived OIDC workload identities as discussed in [Secrets Management in Defense CI/CD](/2026-07-18-secrets-management-defense-cicd/)) avoids state-synchronization failure modes altogether.

---

### Cryptographic Bills of Materials (CBOM) in the CI/CD Pipeline

Most defense enterprises do not actually know where RSA-2048, SHA-1, or ECDH P-256 live across their estates. Cryptography hides inside vendored Go modules, OpenSSL base layers, Java KeyStores, Ingress controllers, service-mesh sidecars, and database drivers.

Just as [SBOMs](/2026-06-20-sbom-dib-supply-chain/) made software supply-chain composition inspectable, a **Cryptographic Bill of Materials (CBOM)**—standardized as an extension in [CycloneDX 1.6+](https://cyclonedx.org/capabilities/cbom/)—turns cryptographic posture into structured, queryable pipeline metadata. A CBOM catalogs every discovered cryptographic asset: algorithms, key lengths, OIDs, protocol versions, certificate expiration dates, and library provenance.

```text
+-----------------------------------------------------------------------------+
|                PQC-READY DEFENSE DEVSECOPS DELIVERY PIPELINE                |
|                                                                             |
|  +------------------+     +---------------------+     +------------------+  |
|  | Source & Build   | --> | SBOM + CBOM Scanner | --> | OPA Policy Gate  |  |
|  | (App / Firmware) |     | (CycloneDX 1.6+)    |     | (CNSA 2.0 Rules) |  |
|  +------------------+     +----------+----------+     +--------+---------+  |
|                                      |                         |            |
|                         Crypto asset inventory                 |            |
|                         (RSA/ECDSA/ML-KEM/OIDs)      Block deprecated       |
|                                      |               algos on new builds    |
|                                      v                         |            |
|                           +---------------------+              v            |
|                           | Artifact Signing    | <------------+            |
|                           | * ML-DSA-87 (CI/CD) |                           |
|                           | * LMS/XMSS (HSM FW) |                           |
|                           +----------+----------+                           |
|                                      |                                      |
|                   +------------------+------------------+                   |
|                   |                                     |                   |
|                   v                                     v                   |
|     +---------------------------+       +-------------------------------+   |
|     | Runtime & Tactical Deploy |       | cATO Compliance Data Lake     |   |
|     | * Hybrid TLS / ML-KEM-1024|       | * OSCAL Evidence (SC-12/SC-13)|   |
|     | * DDIL Handshake Chaos    |       | * FIPS 140-3 Module Tracking  |   |
|     +---------------------------+       +-------------------------------+   |
+-----------------------------------------------------------------------------+
```

Pairing CBOM generation with [Policy as Code](/2026-02-05-policy-as-code-devsecops/) (OPA / Kyverno) stops cryptographic regressions automatically:

* **Discovery phase (Warn):** Generate a CBOM on every merge request, classify every key/cipher by CNSA 2.0 compliance status, and publish a burndown metric per enclave.
* **Enforcement phase (Gate):** Fail new builds that introduce hardcoded classical algorithms, non-FIPS crypto providers, or static certificates lacking automated rotation.
* **Verification phase (Attest):** Sign the CBOM itself alongside the SBOM and container digest with `ML-DSA-87` so downstream enclaves can verify cryptographic posture before admission.

---

### PKI, Certificate Chain Bloat, and Tactical DDIL Links

In the datacenter, migrating TLS 1.3 key exchange from `X25519` to hybrid `X25519MLKEM768` or `ML-KEM-1024` adds negligible CPU latency—lattice math is remarkably fast on modern x86_64 and ARM64 silicon. The real operational bottleneck is **wire size**, especially when signatures move to **ML-DSA-87** inside X.509 certificate chains:

| Primitive | Classical Baseline (ECDSA P-384 / ECDH P-384) | CNSA 2.0 (ML-KEM-1024 / ML-DSA-87) | Wire-Size Impact |
| :--- | :--- | :--- | :--- |
| **KEM Public Key** | ~97 bytes | **1,568 bytes** | ~16x larger |
| **KEM Ciphertext** | ~97 bytes | **1,568 bytes** | ~16x larger |
| **Signature Public Key** | ~97 bytes | **2,592 bytes** | ~27x larger |
| **Digital Signature** | ~96 bytes | **4,627 bytes** | ~48x larger |
| **3-Cert X.509 Chain** | ~2.5 – 3.5 KB | **~22 – 26 KB** | Multi-packet fragmentation |

That jump exposes fragile assumptions across enterprise and tactical infrastructure:

1. **TLS `ClientHello` Fragmentation and Middlebox Drops:**
   Classical `ClientHello` messages fit comfortably inside a single 1,500-byte Ethernet frame. Adding an `ML-KEM-1024` key share pushes `ClientHello` past one packet. Legacy deep-packet inspection (DPI) firewalls, cross-domain guards, and WAN accelerators that inspect only the first TCP segment routinely drop or stall fragmented handshakes.
2. **mTLS and Service Mesh Overhead:**
   In [Zero Trust](/2026-04-25-dod-zero-trust-strategy/) microservice meshes where thousands of pods re-establish short-lived mTLS sessions, a 25 KB certificate chain multiplied across high-churn connections spikes memory and control-plane bandwidth. Keeping certificate chains shallow (Root -> Leaf or Root -> Single Intermediate -> Leaf), enabling TLS 1.3 certificate compression (RFC 8879), and tuning session resumption become mandatory rather than optional optimizations.
3. **Constrained Tactical and DDIL Links:**
   Over tactical radios or contested SATCOM operating under high packet loss, every extra round-trip or fragmented UDP/TCP datagram compounds connection setup failure rates. Teams deploying to disconnected edges should combine PQC handshake trials with [automated chaos fault injection](/2026-08-25-chaos-engineering-defense-systems/)—testing hybrid and pure `ML-KEM-1024` / `ML-DSA-87` handshakes under 30–50% synthetic packet loss and 2,000ms jitter *before* field deployment.

---

### Wiring Crypto-Agility into Continuous ATO

A point-in-time migration from RSA to ML-KEM/ML-DSA is not enough if it leaves the new algorithms just as hardcoded as the old ones. **Crypto-agility**—the architectural ability to swap primitives, key sizes, and certificate profiles via policy and configuration without rewriting application code—is what turns CNSA 2.0 compliance into a durable capability.

Under [NIST SP 800-53 Rev 5](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final) and [Continuous ATO (cATO)](/2026-07-12-continuous-ato-in-practice/), three control families map directly to your PQC telemetry:

* **SC-12 (Cryptographic Key Establishment and Management):** Automated short-lived workload PKI rotation and HSM-enforced key lifecycle policies.
* **SC-13 (Cryptographic Protection):** Enforcing FIPS 140-3 validated cryptographic modules—the primary real-world pacing item as OpenSSL, BoringCrypto, and commercial HSM vendors complete CMVP validations for FIPS 203/204—and eliminating unapproved algorithms via CBOM gates.
* **IA-5 (Authenticator Management):** Tracking certificate and signing-key expiration, algorithm strength, and revocation readiness continuously.

Streaming CycloneDX CBOM summaries and active TLS cipher-negotiation telemetry into [OSCAL](https://pages.nist.gov/OSCAL/) assessment results gives Authorizing Officials live visibility into every remaining classical algorithm in the boundary—and a defensible, data-backed waiver package where legacy hardware cannot yet upgrade.

#### Four Practical Moves for Q1 2027

1. **Add CBOM generation to CI/CD immediately:** Inventory every repository, container base image, and ingress endpoint so your RSA/ECC debt is quantified before contracting officers ask.
2. **Isolate crypto behind platform boundaries:** Terminate TLS and issue mTLS workload identities in centrally managed gateways, service meshes, and secrets brokers rather than letting every application team hand-roll TLS libraries.
3. **Upgrade artifact and firmware signing roots first:** Deploy HSM-backed `LMS`/`XMSS` (for constrained firmware) and `ML-DSA-87` (for CI/CD artifacts) with dual-verification support during transition.
4. **Chaos-test PQC handshakes on realistic link profiles:** Validate `ML-KEM-1024` key shares and `ML-DSA-87` certificate chains through your actual firewalls, load balancers, cross-domain guards, and simulated DDIL links—not just `localhost`.

### The Bottom Line

The hardest part of post-quantum cryptography in defense is not the lattice mathematics—NIST already standardized `ML-KEM` and `ML-DSA`, and major cryptographic libraries already ship them. The hard part is systems engineering: finding every hidden classical dependency with CBOMs, protecting signing roots without tripping over stateful key traps, and surviving 25 KB certificate chains across legacy middleboxes and contested tactical links. Programs that treat CNSA 2.0 as a continuous DevSecOps pipeline capability—rather than a 2030 scramble—will clear the 2027 acquisition gate with crypto-agile architectures built to last.
