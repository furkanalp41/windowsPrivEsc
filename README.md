<div align="center">

# 🪟 Windows PrivEsc Akademi

### OSCP · Hack The Box · TryHackMe için senaryo bazlı, adım adım Windows yetki yükseltme rehberi

**Sıfır bağımlılık · Offline çalışır · Her komutta tek-tık kopyala**

[![License: MIT](https://img.shields.io/badge/License-MIT-39d353.svg)](LICENSE)
[![Made for OSCP](https://img.shields.io/badge/Made%20for-OSCP%20%7C%20HTB%20%7C%20THM-36c5f0.svg)]()
[![No Dependencies](https://img.shields.io/badge/dependencies-0-39d353.svg)]()
[![No Build](https://img.shields.io/badge/build-yok-f0a020.svg)]()
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-39d353.svg)]()

<br>

![Ana sayfa](docs/screenshot-home.png)

</div>

> **TL;DR (EN):** A zero-dependency, offline-first static site that teaches **Windows privilege escalation** the way you actually do it on OSCP / HTB / TryHackMe — scenario by scenario, step by step, every command copy-paste ready. Just open `index.html`.

---

## 🎯 Bu nedir?

Lab'da/sınavda Windows yetki yükseltirken "şimdi ne yapacaktım?" diye takıldığın anlar için yapıldı. Rastgele komut denemek yerine:

1. **`whoami /priv`** + winPEAS çalıştır,
2. **karar tablosundan** bulguna karşılık gelen senaryoyu seç,
3. adımları sırayla uygula → **`NT AUTHORITY\SYSTEM`**.

Her senaryo gerçek bir saldırı akışıdır: *ne zaman bu senaryo → doğrula → payload hazırla → dosyayı transfer et → tetikle → proof al → sorun giderme.* `certutil` dosya transferinden mimikatz'a kadar tüm yardımcı komutlar dahil.

---

## ✨ Özellikler

- 🎯 **10 tam senaryo** — SeImpersonate/Potato, Unquoted Path, zayıf servis izinleri, AlwaysInstallElevated, kayıtlı şifreler, SeBackup→SAM dump, kernel, scheduled task, DLL hijack.
- 🪙 **Privilege istismarı** — `whoami /priv` çıktısındaki her token yetkisinin (SeImpersonate, SeBackup, SeRestore, SeTakeOwnership, SeDebug, SeLoadDriver, SeManageVolume) ne işe yaradığı + nasıl istismar edildiği.
- ⚡ **Yardımcı komutlar** — `certutil` ve **tüm** dosya transfer yöntemleri, reverse shell'ler, shell upgrade, exploit derleme, mimikatz, Impacket, evil-winrm, RDP/kullanıcı ekleme.
- 🔍 **Anında arama** — `/` tuşuna bas, `certutil` / `seimpersonate` / `unquoted` yaz; ilgili bölüm anında gelsin.
- 📋 **Tek-tık kopyala** — her kod bloğunun köşesinde kopyala butonu (offline `file://` modunda bile çalışır).
- 🧭 **Karar tablosu** — hangi enumeration bulgusu → hangi senaryo.
- 📋 **Cheat sheet** — en kritik tek satırlar tek sayfada.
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

## 📚 İçindekiler (34 bölüm)

| Grup | İçerik |
|------|--------|
| 🧭 **Başlangıç** | Metodoloji + **karar tablosu** (bulgu → senaryo eşleştirmesi) |
| 🔍 **Enumeration** | Tam manuel komut listesi · winPEAS / PowerUp / Seatbelt / accesschk · araç indirme & çalıştırma |
| 🎯 **Senaryolar** | Aşağıdaki 10 tam akış |
| 🛠️ **Teknik Kütüphanesi** | UAC bypass · Startup Apps · Servis registry izinleri · GPP/SYSVOL · Port forward / pivot |
| 🪙 **Privilege İstismarı** | SeImpersonate · SeBackup · SeRestore · SeTakeOwnership · SeDebug · SeLoadDriver · SeManageVolume + harita |
| ⚡ **Yardımcı Komutlar** | Dosya transferi · Reverse shell · Shell upgrade · Derleme · Mimikatz · Impacket · evil-winrm · RDP |
| 📋 **Hızlı Referans** | Kopyala-yapıştır cheat sheet |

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
├── index.html        # İçerik (34 markdown bloğu) + sayfa kabuğu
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

- `data-group`: `method · enum · scenario · technique · privilege · helper · cheat`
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
