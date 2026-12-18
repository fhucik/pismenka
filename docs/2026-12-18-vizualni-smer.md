# Písmenka – vizuální směr

Typ: statické HTML bez buildu, bez knihovny, čisté CSS s tokeny a SVG v kódu (ui-tvorba krok 1).

## Pro koho a k čemu

Čtyřletá Elen na iPadu. Hlavní úkol: ťuknout na správné písmeno a radovat se z rostoucího Dominika a Elen. Nečte, takže vše je obraz, velké plochy a hlas.

## Koncept: kouzelná samolepková knížka

Všechno vypadá jako **samolepky nalepené na stránce**: postavy, doplňky, bubliny s písmeny i tlačítka mají **silný bílý ořezový okraj** (die-cut, 6–10 px podle velikosti), pod ním jemný stín a obrys v tmavě švestkové barvě (ne černé). Scény (louka, útes) jsou **vrstvené papírové výstřižky**: ploché tvary ve 3–4 vrstvách bez textur a gradientů. Album písmen je pak doslova samolepková knížka a doplňky v šatníku jsou samolepky, které se „nalepí“ na postavu. Proto koncept sedí k obsahu, ne jen jako ozdoba.

**Jedna výrazná věc:** písmeno ve hře a při seznámení je **tlustý „bonbonový“ znak**: ui-rounded, řez 800–900, výplň barvy postavy, bílý okraj samolepky, lesklý odlesk (jeden bílý půlměsíc s průhledností) a 2–3 jiskry kolem. Všechno ostatní je klidné.

## Barvy (tokeny)

| Token | Hex | Použití |
|---|---|---|
| `--ink` | `#4A3B6B` | obrysy, ikony (kontrast na pastelech ≥ 7:1) |
| `--sticker` | `#FFFFFF` | ořezový okraj samolepek |
| `--unicorn-pink` | `#FF8FC7` | hříva, Dominikova písmena |
| `--lavender` | `#B79CFF` | hříva, stíny jednorožce `#E6DDFF` |
| `--mint` | `#7FE3C4` | hříva, louka světlá `#9EE6B8`, tmavá `#6FCF97` |
| `--sun` | `#FFD66B` | hvězdičky, korunka, roh jednorožce |
| `--sky` | `#CFEFFF` | nebe louky |
| `--sea` | `#7FD8E8` / `#3FB6C9` / `#1E7F99` | tři vrstvy vody útesu |
| `--coral` | `#FF9E9E` | korály, Elenina písmena |
| `--sand` | `#FFE6B3` | písek útesu |

Barvy postav jsou pevné ilustrace: tmavý režim se neřeší, scény se neinvertují. *(Rozhodnutí: appka pro dítě, žádný systémový tmavý režim.)*

## Písmo

`ui-rounded` (SF Pro Rounded v iPadu), offline a bez stahování. Písmena řez 800, velikost ve hře ≥ 18vh, při seznámení ≥ 40vh. Text je jen v rodičovském koutku: tam ui-rounded 400/600, 17 px.

## Rozvržení (iPad na šířku, na výšku se skládá pod sebe)

Domov:
```
+------------------------------------------------+
|[skrytý roh]                   [sklenička ☆]    |
|   nebe / voda (vrstva 1)                       |
|                 [  POSTAVA  ]                  |
|   kopce / útes (vrstvy 2–3)                    |
|       ( ▶ )        ( ★ )        ( 👗 )         |   ← samolepková tlačítka 120 px
+------------------------------------------------+
```
Hra:
```
+------------------------------------------------+
|( 🔊 )                          [sklenička ☆]   |
|        [mráček A]  [mráček M]  [mráček E]      |   ← 180–220 px
| [postava malá]                                 |
+------------------------------------------------+
```
Zarovnání na střed. Rozestupy s rytmem 8/16/32/48 px. Radiusy mají hierarchii: velké samolepky jsou organické tvary, tlačítka kruhy a rodičovský koutek 12 px.

## Pohyb

Jen to, co odpovídá na akci (ťuknutí: samolepka se lehce „odlepí“ scale 1.08 a vrátí), a klidné živé drobnosti postavy: mrknutí každých ~4 s, pohupování ±4 px za 3 s, vlnění ocásku. Velká oslava jen při růstu. Všechno vypnout při `prefers-reduced-motion`.

## Kontrola proti výchozímu AI vzhledu

- *Pastelový gradient přes celé pozadí* (což je výchozí stav kostry) jsem nahradil plochými vrstvenými scénami. Gradient je klišé, vrstvy papíru nesou téma.
- Žádné identické karty: album jsou samolepky nalepené mírně natočené (±3°), ne mřížka karet.
- Žádný krém, terakota, neon, sklo ani svatozář.
