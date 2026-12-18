# Písmenka – obtahování a puzzle u nového písmene

Stav: schváleno rodičem (2026-12-18). Navazuje na `2026-12-18-pismenka-design.md`.

## Proč

Ela se písmena zatím učí jen poslechem a hledáním. Má si nové písmeno osahat i rukou: nejdřív ho obtáhnout, pak složit. Tvar si tak zapamatuje líp a nové písmeno dostane víc pozornosti, než přijde hledání.

## Co se mění (rozhodnutí rodiče)

Průběh nového písmene: **úvod** (písmeno, obrázek, „m… jako medvěd“) → **obtahování 3× po sobě** → **puzzle ze 4 dílků** → **hledací hra** (kolo jako dosud).

- Obtahování je **volné kreslení** přes jemnou předlohu. Pořadí ani směr tahů se nehlídají.
- Týká se jen nově uváděných písmen. Už uvedená písmena se zpětně neobtahují.

## Cíle, ne-cíle, anti-cíle

- Cíl: čtyřletá to zvládne sama a prstem, bez čtení a bez pomoci rodiče.
- Ne-cíl: učit správné pořadí a směr tahů (to by byla varianta „jako ve škole“), obtahování z alba, malá písmena.
- Anti-cíl: obrazovka, ze které se nedá pohnout dál, nebo hlášení, že to nakreslila „špatně“. Prohrát se nedá, stejně jako ve zbytku appky.

## Varianty (zvažované)

- **A) Volné kreslení s kontrolou pokrytí** (vybráno rodičem): předloha je písmeno vykreslené stejným písmem jako jinde v appce. Appka spočítá, kolik předlohy prst pokryl. Funguje hned pro všech 31 písmen včetně háčků a CH a nedá se pokazit.
- B) Tahy jako ve škole: startovní tečky, šipky, pořadí. Pro každé písmeno ručně kreslené tahy a přísnější kontrola. Zamítnuto jako zbytečně přísné pro čtyřletou.

## Obtahování (moje volby, k připomínkám)

- Velké písmeno uprostřed obrazovky jako jemná světlá předloha (barva postavy, průhledná) s tečkovaným okrajem. Postava stojí u kraje jako v ostatních obrazovkách.
- Prst kreslí silnou čarou v barvě postavy, tloušťka zhruba jako tah písmene.
- Hlas na začátku: „Obtáhni písmenko prstem.“
- **Hotovo**, když čára pokryje aspoň **60 %** předlohy. Čmárání mimo předlohu se nepočítá ani netrestá. Pak přijde pochvala, třpytky a hvězdička do skleničky, kresba se smaže a jde se znovu.
- Nahoře jsou 3 prázdné hvězdičky, každé obtažení jednu rozsvítí. Po třetím se jde na puzzle.
- Tlačítko **„Smazat“** kresbu vymaže a dá se začít znovu.
- Pojistka proti zaseknutí: když po 25 vteřinách kreslení pořád není 60 %, ozve se nápověda („Zkus to celé obtáhnout“). Po 45 vteřinách se obtažení uzná, aby se nikdy nezasekla.

## Puzzle (moje volby, k připomínkám)

- Uprostřed je obrys písmene (stejná jemná předloha) rozdělený na 4 pole 2×2.
- 4 dílky = písmeno rozstříhané na čtvrtiny. Leží rozházené a lehce natočené kolem obrysu.
- Ela dílek přetáhne prstem. Když ho pustí blízko jeho místa, dílek se srovná a zacvakne (zvuk „pop“). Jinde zůstane ležet, kde ho pustila, a nic se neděje.
- Hlas na začátku: „Slož písmenko z dílků.“ Po posledním dílku písmeno zazáří, ozve se „m… jako medvěd“ a hvězdička. Pak začne hledací hra.
- Pojistka: dílek, na který dlouho nikdo nesáhne, se po 20 vteřinách lehce zavrtí jako nápověda.

## Co zůstává

- Postup učení (kdy je písmeno naučené, růst Dominika, doplňky do šatníku) se nemění. Obtahování a puzzle dávají jen hvězdičky.
- Zvuky dál generuje Zuzana. Přibudou hlášky „trace“, „trace-hint“ a „puzzle“.
- `prefers-reduced-motion` se respektuje (žádné třesení ani létání).

## Na staviteli

- Kontrola pokrytí: předlohu vykreslit do skrytého canvasu a porovnat s kresbou na mřížce (třeba 64×64). Logiku napsat jako čistou funkci s testy.
- Logika zacvaknutí dílků (vzdálenost, pořadí) také jako čistá funkce s testy. Obrazovky ověřit vizuálně při velikostech 1024×768 a 768×1024.
- Když se appka zavře uprostřed obtahování, písmeno už je uvedené a příště obtahování přeskočí. Je to přijatelné, neřeší se.
