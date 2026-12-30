# Türkçe destek çalışma notları

Çatal: `bahattinercan/wfhelper-tr` (SunlessDantes/WFHelper, MIT lisanslı WFHelper/WFHelper devam çatalı; GitHub deposu 30 Aralık 2026'da wfhelper-tr olarak yeniden adlandırıldı).
Aktif dal: `feat/turkish-support-v2`, taban `upstream/main` (`0684613`, 29 Ara 2026).
Eski dal `feat/turkish-support` (upstream `06fa6897` tabanlı 8 commit) arşivde duruyor;
yeni mimaride çoğu karşılığı Sunless tarafından farklı şekilde çözüldüğü için taşınmadı.

## Neden

Warframe'in Türkçe istemcisinde AlecaFrame desteklenmiyor. Açık kaynak WFHelper'ın
envanter ve isim katmanı oyun dilini zaten izliyor; eksik kalan ekran okuma (OCR),
riven metni ve arayüz dilinin Türkçesiydi.

## Sonuçlanan kararlar

- S1: Sunless `main` tabanından yeni dal açılır, eski dal arşivde kalır.
- S2: Yerel `main` Sunless `main`'e hızlı ileri sarılır; `upstream` adresi
  `SunlessDantes/WFHelper` olur, eski `WFHelper/WFHelper` `original-upstream` olarak kalır.
  Push yalnız sahibin talimatıyla yapılır.
- S3: Tam Türkçe oyun-dili desteği + Türkçe arayüz (`src/i18n/tr.json`).
- S4: Taban `sunless-main` (`0684613`).

## Sunless tabanında zaten hazır olanlar

- `services/gameLocale.ts`: 15 oyun dili, `tr` dahil; `src/data/itemNames/tr.json` yükleniyor.
- `localizedNameFields`: item DB, relicService, overlay, mastery ve riven ekranlarında
  lokalize isimler; dil değişince `ipc/systemIpc.ts` reward scanner'ı yeniler.
- Reward eşlemesinde dil alias'ları (`gameLanguageAlias`), aksan katlama ve fuzzy eşleme.
- `services/rivenNames.ts`: riven stat etiketleri DE `ExportUpgrades` sözlüğünden lokalize.
- `warframe-api-helper` indirme yolu tamamen kaldırılmış (eski `f6d49982` gereksiz;
  yalnız AboutCard bağlantısı `hex-call` olarak güncellendi).

## Bu dalda eklenen Türkçe parçalar

| Dosya                                                     | Ne yapar                                                                                                                            |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `services/ocrLanguage.ts`                                 | Oyun dilini Windows OCR etiketine çevirir; reward taraması için `ko` ve `tr` paketlerini seçer                                      |
| `services/korean/koLocale.ts`, `services/korean/koOcr.ts` | OCR dil seçimi ve dil paketi probe'u aktif dile göre genelleştirildi; dil başına bir kez probe, eksik paket uyarısı                 |
| `config/shared/textNormalize.ts`                          | `foldDiacritics`: `İ/ı` ve tüm aksanlar katlanır; `normalizeForSearch` ve `normalizeForOcr` kullanır                                |
| `config/shared/turkishRivenText.ts`                       | Türkçe riven OCR metnini İngilizce stat sözlüğüne çevirir (baştaki `%`, yapışık `sn`, `Grineer'a ... verir`, OCR harf kaymaları)    |
| `ipc/overlay/rivenScanText.ts`                            | `preprocessOcrText` içinde `tr` için Türkçe çeviriyi çağırır                                                                        |
| `services/rivenNames.ts`                                  | `cleanTurkishStatLabel`: `%`, `sn`, `verir` temizliği; `SlideAttackCritChanceMod` override'ı                                        |
| `services/rewardOcrOnnx.ts`                               | ONNX satır temizliği tüm yazı sistemlerini korur (`ş, ğ, ı, İ, ç, ö, ü`)                                                            |
| `src/i18n/tr.json`                                        | Türkçe arayüz kataloğu: 3.146 çeviri; 97 anahtar İngilizce fallback (özel ad, kısaltma, WTB/WTS, relic tier, placeholder biçimleri) |
| `src/lib/i18n.ts`, `ipc/overlayI18n.ts`                   | `tr` dili seçeneklerde, yükleyicide ve overlay sözlüklerinde                                                                        |
| `src/data/petTraits.json`, `src/data/petTraits.ts`        | 166 renk/desen adına DE `dict.tr.json` karşılığı eklendi; `tr` alanı zorunlu                                                        |
| `src/components/settings/AboutCard.svelte`                | `warframe-api-helper` bağlantısı `hex-call` deposuna çevrildi                                                                       |
| `tests/main/turkish/*`                                    | Dil normalizasyonu, reward eşleme, riven metni, OCR dili, riven etiketleri, Türkçe i18n testleri                                    |

## Arayüz çevirisi

- `src/i18n/en.json` 3.243 anahtar; `tr.json` 3.146 anahtar taşır.
- Fallback'te kalan 97 anahtar: 4 `common.whisper*` (takas sohbeti İngilizce kalır),
  16 dil-nötr anahtar (`appearance.label.grade*`, `inventory.wt[bs]*`, `relics.tier.*`)
  ve 77 özel ad/kısaltma/biçim dizesi (Warframe, Relic tier adları, WTB, `{value}`
  gibi). Tam liste `tests/main/turkish/i18nTr.test.ts` içinde belgelidir.
- Terimler için DE `warframe-public-export-plus/dict.tr.json` sözlüğü esas alındı:
  Relic = Relik, Arbitration = Arbitrasyon, Platinum = Platin, Credit = Kredi vb.

## Doğrulama

Git Bash ile:

```bash
cd /c/Orca/WFHelper
pnpm exec vitest run tests/main/turkish
pnpm test
pnpm run typecheck
pnpm run lint
pnpm run format:check
pnpm run check
pnpm run build
```

Hedefli testler: `tests/main/turkish/*` (33 test), ayrıca
`tests/main/korean/koOcr*.test.ts`, `tests/main/rivenNames.test.ts`,
`tests/main/rewardScannerGameLanguage.test.ts`, `tests/main/spanish/rivenScanTextEs.test.ts`.

## Canlı doğrulama (game3090, 30 Aralık 2026)

- Test build'leri Windows NSIS ile kuruldu: `2.3.0-tr.1`, `2.3.0-tr.2`, son
  düzeltmelerle `2.3.0-tr.3`. Uygulama logunda Türkçe ayarlar aktif:
  `[OverlayI18n] locale=tr`, `[GameLocale] locale=tr`, `tr: 4069 names loaded`,
  `[RewardScanner] Item list updated: 608 items, 589 localized`.
- Relic planner: `era detection: era=lith conf=1.000`, `refinement rows sent
count=75 era=lith`, görev tier'i `VoidT1` üzerinden `lith` eşleşti. Ödül overlay
  taraması aynı oturumda Türkçe isimlerle çalıştı; kullanıcı onayı alındı.
- Riven taraması: ilk turda `Mermi Hizl` / `Mermi'Hizl` (Projectile Speed),
  `Corpus'a x0,72 Hasar` / `Infested'e x1,53 Hasar` (değer sırası) ve
  `Coklu Atis1` (sondaki OCR rakamı) hataları logdan yakalandı ve düzeltildi.
  Düzeltme sonrası log: `roll scan: 3 stats found x1.66 Damage to Corpus, +68.6%
Magazine Capacity, -49.9% Status Chance`; sonraki kartta `+107.5% Heat,
+114.6% Multishot`. Overlay stat satırları, "en iyi" çipleri ve benzer ilan
  etiketleri Türkçe `displayName` ile geliyor; eşleme/grading İngilizce adlarla
  devam ediyor.
- Logda görülen `+85.3% yakinlastirma` (Zoom) ve DE sözlüğündeki diğer riven
  statları (`Statü Hasarı`, `Zayıf Nokta Hasarı`, elementler) Türkçe sözlüğe
  eklendi; `rivenTurkishText.test.ts` bunları kapsıyor.
- Windows OCR paketi olarak makinede yalnız `tr` kurulu. Eksik paket davranışı
  (probe, "OCR language is not installed" uyarısı ve İngilizceye düşme) sahte
  motorla `tests/main/turkish/ocrLanguage.test.ts` ve `koOcr` testlerinde
  doğrulandı; canlıda ikinci bir dil paketi kurulu olmadığı için ayrıca
  tetiklenmedi.
- `src/data/petTraits.json` içindeki 166 renk/desen adının tamamına DE
  `dict.tr.json` karşılığı eklendi (`Ash Grey` -> `Ash Grisi`, `Striped Fur
Pattern` -> `Çizgili Kürk Deseni`); `petTraitsData.test.ts` ve
  `petGenetics.test.ts` bunu doğruluyor.

## Açık işler

- `tests/main/i18nGameTerms.test.ts` yalnız Almanca terim tablosu tutuyor; Türkçe
  terimler `i18nTr.test.ts` kapsamında ayrıca izlenebilir.
- Yayın: sürüm etiketi/paket ancak sahibin talimatıyla kesilir; `build.publish`
  hâlâ upstream kanalını gösteriyor.
- Commit ve push sahibin talimatıyla yapılır; dal `feat/turkish-support-v2`
  üzerinde yerel değişiklikler bekliyor.
