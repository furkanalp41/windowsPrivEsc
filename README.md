<div align="center">

# 🪟 Windows PrivEsc Akademi

### OSCP · Proving Grounds · Hack The Box · TryHackMe için senaryo bazlı, adım adım Windows yetki yükseltme + Active Directory rehberi

**65 bölüm · İlk Erişim → SYSTEM → Domain Admin · Sıfır bağımlılık · Offline · Tek-tık kopyala**

[![License: MIT](https://img.shields.io/badge/License-MIT-39d353.svg)](LICENSE)
[![Made for OSCP](https://img.shields.io/badge/Made%20for-OSCP%20%7C%20PG%20%7C%20HTB%20%7C%20THM-36c5f0.svg)]()
[![Bölümler](https://img.shields.io/badge/bölüm-65-39d353.svg)]()
[![Active Directory](https://img.shields.io/badge/Active%20Directory-13%20bölüm-f0a020.svg)]()
[![Reverse Shell](https://img.shields.io/badge/reverse%20shell-13%20yöntem-36c5f0.svg)]()
[![No Dependencies](https://img.shields.io/badge/dependencies-0-39d353.svg)]()

<br>

![Ana sayfa](docs/screenshot-home.png)

</div>

> **TL;DR (EN):** A zero-dependency, offline-first static site that teaches the **full Windows attack chain** the way you actually do it on OSCP / Proving Grounds / HTB / TryHackMe — initial access (foothold) → local privesc → **Active Directory to Domain Admin** — scenario by scenario, step by step, every command copy-paste ready. Includes a complete reverse-shell arsenal and a PG-box → technique index. Just open `index.html`.

---

## 🎯 Bu nedir?

Lab'da/sınavda Windows yetki yükseltirken "şimdi ne yapacaktım?" diye takıldığın anlar için yapıldı. Rastgele komut denemek yerine:

1. **`whoami /priv`** + winPEAS çalıştır,
2. **karar tablosundan** bulguna karşılık gelen senaryoyu seç,
3. adımları sırayla uygula → **`NT AUTHORITY\SYSTEM`**.

Her senaryo gerçek bir saldırı akışıdır: *ne zaman bu senaryo → doğrula → payload hazırla → dosyayı transfer et → tetikle → proof al → sorun giderme.* `certutil` dosya transferinden mimikatz'a kadar tüm yardımcı komutlar dahil.

---

## ✨ Özellikler

- 🚪 **İlk Erişim (Foothold) — 8 bölüm** — port→servis→saldırı karar tablosu, zafiyetli yazılım istismarı (SmarterMail, H2 Database, HP Power Manager, Argus DVR, Squid, WordPress…), **ODT/LibreOffice & Word makro ile shell**, dosya yükleme→webshell, LFI/traversal, SQLi (xp_cmdshell / INTO OUTFILE), komut enjeksiyonu/SSTI, FTP-anon/default/spray.
- 🎯 **13 tam senaryo** — SeImpersonate/Potato, Unquoted Path, zayıf servis izinleri, AlwaysInstallElevated, kayıtlı şifreler, SeBackup→SAM dump, kernel, scheduled task, DLL hijack + **RunasCs, PrintNightmare, HiveNightmare**.
- 🏛️ **Active Directory — 13 bölüm** — metodoloji, creds'siz/creds'li enum + BloodHound, AS-REP Roasting, Kerberoasting, password spray, **DCSync**, yatay hareket (PtH/PtT), ACL/GMSA/Shadow-cred abuse, **RBCD (Resourced)**, Silver/Golden ticket, MSSQL, **AD CS (ESC1–ESC8)**.
- 🪙 **Privilege istismarı** — `whoami /priv` çıktısındaki her token yetkisinin (SeImpersonate, SeBackup, SeRestore, SeTakeOwnership, SeDebug, SeLoadDriver, SeManageVolume) ne işe yaradığı + nasıl istismar edildiği.
- ⚡ **Yardımcı komutlar** — `certutil` ve **tüm** dosya transfer yöntemleri, **eksiksiz reverse shell cephaneliği** (PowerShell/Nishang/ConPty/powercat/msfvenom tüm formatlar/LOLBins/socat/bind), AMSI & ExecutionPolicy bypass, **Buffer Overflow rehberi (Kyoto)**, mimikatz, Impacket, evil-winrm.
- 📋 **PG kutu → teknik indeksi** — tjnull NetSecFocus listesindeki Windows & AD pratik kutuları (Algernon, Jacko, Kevin, Resourced, Hutch, Squid, DVR4, Shenzi, Nickel, Slort, MedJed…) hangi tekniği öğretir, tek tabloda.
- 🔍 **Anında arama** — `/` tuşuna bas, `certutil` / `kerberoast` / `rbcd` / `odt` yaz; ilgili bölüm anında gelsin.
- 📋 **Tek-tık kopyala** — her kod bloğunun köşesinde kopyala butonu (offline `file://` modunda bile çalışır).
- ⚡ **Sıfır bağımlılık** — framework yok, build yok, internet yok. Çift tıkla açılır.

<div align="center">

![Senaryo sayfası](docs/screenshot-scenario.png)

</div>

---

## 🚀 Hızlı Başlangıç

Kurulum, `npm install`, build **yok**. Üç yoldan biri:

### 1) En hızlı — offline (önerilen lab/sınav için)
`index.html` dosyasına **çift tıkla**. Tarayıcıda açılır, internet gerekmez. Lab/sınav makinene kopyalayıp orada da açabilirsin.

### 2) Yerel sunucu (kopyalama en stabil)
```bash
git clone https://github.com/furkanalp41/windowsPrivEsc.git
cd windowsPrivEsc
python3 -m http.server 8080
# Tarayıcı: http://localhost:8080
```

### 3) Ücretsiz yayınla (GitHub Pages)
Repo → **Settings → Pages → Branch: `main` / `root`** seç. Site `https://furkanalp41.github.io/windowsPrivEsc/` adresinden açılır. (Statik olduğu için ekstra ayar gerekmez.)

---

## 📚 İçindekiler (65 bölüm)

| Grup | İçerik |
|------|--------|
| 🧭 **Başlangıç** | Metodoloji + **karar tablosu** (bulgu → senaryo eşleştirmesi) |
| 🔍 **Enumeration** | Tam manuel komut listesi · winPEAS / PowerUp / Seatbelt / accesschk · araç indirme & çalıştırma |
| 🚪 **İlk Erişim** | Port→servis karar tablosu · zafiyetli yazılım · **ODT/VBA makro shell** · upload→webshell · LFI · SQLi · komut enjeksiyonu · FTP-anon/spray |
| 🎯 **Senaryolar** | Aşağıdaki 13 tam yetki yükseltme akışı |
| 🏛️ **Active Directory** | Enum (null/creds) + BloodHound · AS-REP/Kerberoast · spray · DCSync · lateral (PtH/PtT) · ACL/GMSA · **RBCD** · ticketler · MSSQL · AD CS |
| 🛠️ **Teknik Kütüphanesi** | UAC bypass · Startup Apps · Servis registry izinleri · GPP/SYSVOL · Port forward / pivot · yazılabilir %PATH% |
| 🪙 **Privilege İstismarı** | SeImpersonate · SeBackup · SeRestore · SeTakeOwnership · SeDebug · SeLoadDriver · SeManageVolume + harita |
| ⚡ **Yardımcı Komutlar** | Dosya transferi · **Reverse shell cephaneliği** · AMSI bypass · **BOF rehberi** · Shell upgrade · Mimikatz · Impacket · evil-winrm |
| 📋 **Hızlı Referans** | Cheat sheet · **PG kutu→teknik indeksi** · AD tek-satır cheat |

### 🎯 Senaryolar

| # | Senaryo | Tetikleyici (ne zaman?) | Zorluk |
|---|---------|--------------------------|--------|
| **S1** | SeImpersonate → SYSTEM (Potato) | `whoami /priv` → `SeImpersonatePrivilege` | 🟢 Kolay |
| **S2** | Unquoted Service Path → SYSTEM | Tırnaksız + boşluklu servis yolu | 🟡 Orta |
| **S3** | Zayıf Servis İzinleri (`sc config`) | `SERVICE_CHANGE_CONFIG` yetkin var | 🟢 Kolay |
| **S4** | Zayıf Servis Binary İzinleri | Servis exe'sine yazma yetkin var | 🟢 Kolay |
| **S5** | AlwaysInstallElevated → MSI | İki registry anahtarı da `0x1` | 🟢 Kolay |
| **S6** | Kayıtlı Kimlik Bilgileri | `cmdkey` / Autologon / unattend.xml | 🟡 Orta |
| **S7** | SeBackup → SAM Dump → PtH | `whoami /priv` → `SeBackupPrivilege` | 🟡 Orta |
| **S8** | Kernel Exploit → SYSTEM | Yamasız/eski `systeminfo` | 🟡 Orta |
| **S9** | Scheduled Task → SYSTEM | SYSTEM görevin tetiklediği yazılabilir script | 🟡 Orta |
| **S10** | DLL Hijacking → SYSTEM | Yazılabilir yolda aranan eksik DLL | 🔴 Zor |
| **S11** | Bulunan Parola → Admin (RunasCs) | Config/not/gpg/reuse'da parola buldun | 🟢 Kolay |
| **S12** | PrintNightmare (CVE-2021-34527) | Print Spooler açık, yamasız | 🟡 Orta |
| **S13** | HiveNightmare / SeriousSAM | SAM/SYSTEM hive'ları okunabilir (icacls) | 🟡 Orta |

> Ayrıca **🚪 İlk Erişim** grubu foothold'a (shell almaya) odaklanır, **🏛️ Active Directory** grubu domain ele geçirmeyi (Domain Admin) anlatır — ikisi birlikte zincirin tamamını kapsar.

---

## 🕹️ Nasıl Kullanılır?

- **Gezinme:** Sol menüden grup/senaryo seç. Sayfa altındaki ← / → ile sıradakine geç.
- **Arama:** `/` tuşu veya üstteki kutu. Herhangi bir komutu/tekniği anında bul.
- **Kopyala:** Her kod bloğunun sağ üstündeki **📋 Kopyala**.
- **Mantık:** `whoami /priv` + winPEAS → **karar tablosu** → ilgili senaryo → adımları uygula → `type C:\Users\Administrator\Desktop\proof.txt`.

---

## 🧱 Mimari (neden böyle?)

Tamamen statik: **`index.html` + `css/styles.css` + `js/app.js`**. Framework, paket, build adımı yok.

| Karar | Neden |
|-------|-------|
| Saf vanilla JS, sıfır bağımlılık | Anında açılır, "çok hızlı çalışsın" hedefi |
| İçerik HTML içine gömülü markdown | Offline `file://` ile çalışır; komutlardaki `\` ve tırnaklar bozulmaz |
| Kendi yazılmış mini markdown render + arama | Harici kütüphane indirmeye gerek yok, tek dosya offline |

```
windowsPrivEsc/
├── index.html        # İçerik (65 markdown bloğu) + sayfa kabuğu
├── css/styles.css    # Koyu terminal teması
├── js/app.js         # Markdown render + arama + routing + kopyala
├── docs/             # README görselleri
├── README.md
└── LICENSE
```

---

## ➕ İçerik Ekleme / Katkı

Yeni bir teknik eklemek için `index.html` içine bir blok koyman yeterli — menü ve sayfa **otomatik** oluşur:

```html
<script type="text/markdown" data-id="benzersiz-id" data-group="scenario"
        data-title="Yeni Senaryo Başlığı" data-difficulty="Orta"
        data-tags="etiket1, etiket2">
## Adım 1 — ...
Açıklama metni.
```cmd
whoami /priv
```
> tip: İpucu kutusu.
</script>
```

- `data-group`: `method · enum · foothold · scenario · ad · technique · privilege · helper · cheat`
- Kullanılabilir bloklar: başlıklar (`##`), kod (` ``` `), listeler, tablolar, ve callout'lar: `> note:`, `> tip:`, `> warn:`, `> win:`, `> info:`.

PR'lar memnuniyetle karşılanır. Yeni senaryolar, eklemeler ve düzeltmeler için Issue/PR aç.

---

## ⚖️ Yasal Uyarı

> Bu materyal **yalnızca eğitim ve yetkili güvenlik testi** içindir: kendi lab ortamın, OSCP Proving Grounds, Hack The Box, TryHackMe veya **yazılı izinli** sızma testleri.
>
> İzinsiz sistemlere erişim ve yetki yükseltme birçok ülkede **suçtur**. Sorumluluk tamamen kullanıcıya aittir. Bilgiyi etik kullan.

---

## 📄 Lisans

[MIT](LICENSE) — özgürce kullan, değiştir, paylaş.

<div align="center">

**⭐ Faydalı bulduysan repoya yıldız bırak — başka pentest öğrencileri de bulsun.**

OSCP yolunda başarılar 🚀 — *Try Harder.*

</div>
