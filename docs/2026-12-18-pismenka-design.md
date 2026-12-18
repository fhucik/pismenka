# Písmenka s jednorožcem a mořskou pannou – návrh

Datum: 2026-12-18

## Proč a pro koho

Appka pro čtyřletou holčičku na iPad. Zná pár písmen a má se naučit **poznávat písmena (tvar) a jejich zvuky**. Hra kolem toho ji má bavit, aby se sama ráda vracela. Téma: **jednorožci a mořské panny**, krásná dětská grafika.

Dítě nečte, takže **všechno musí být namluvené** a ovládané jen ťukáním na velké plochy.

## Cíle

- Rozpoznat velké tiskací písmeno a spojit ho se zvukem.
- Motivace přes **rostoucí kamarádku**: nejdřív jednorožec, potom mořská panna. Rostou po etapách a za každé naučené písmeno dostane dítě drobnou odměnu (doplněk), kterou kamarádku ozdobí.
- Funguje offline z ikony na ploše iPadu, postup se pamatuje.

## Co to není (non-goals pro v1)

- Malá písmena, psaní/obtahování prstem, skládání slov a čtení slabik.
- Účty, cloud, víc dětí na jednom iPadu.
- Nahrávání vlastního hlasu rodičem (přijde později, zvukový systém s tím počítá).

## Anti-cíle (co by byl neúspěch, i kdyby to fungovalo)

- Dítě může „prohrát“, je pod časovým tlakem nebo slyší negativní zvuk. Chyba = jen jemné „zkus to znovu“ a správná odpověď zabliká.
- Nečitelné nebo malé ovládací prvky, text, kterému dítě musí rozumět.
- Reklamy, odkazy ven, cokoli, kde se dá z appky omylem „utéct“.
- Odměny tak časté, že ztratí hodnotu, nebo tak vzácné, že ji to přestane bavit.

## Obsah: písmena

31 písmen, velká tiskací:
A B C Č D Ď E F G H CH I J K L M N Ň O P R Ř S Š T Ť U V Y Z Ž

Dlouhé samohlásky (Á, É, Í…), Ů, Q, W, X jsou mimo v1.

- **Jednorožec:** prvních 16 písmen, **mořská panna:** zbylých 15.
- Pořadí volím od jednodušších a častých (A M E O L I S T U P V J…), háčková a těžší (Ř, Ď, Ť, Ň, CH) spíš ke konci. *Moje volba.*
- Každé písmeno má **obrázek slova, které jím začíná** (A – ananas, M – myš…). Obrázky slov řeším **emoji z iPadu** (Apple emoji jsou detailní a hezké, šetří kreslení 31 obrázků). *Moje volba.*

### Zvuk písmene

Učí se **zvuk**, ne název („mmm“, ne „em“). Hlas je česká **Zuzana**, ale ne živá syntéza v iPadu: všechny promluvy (zvuky písmen, slova, pokyny, pochvaly) se **předem vygenerují na Macu** (`say -v Zuzana`) do zvukových souborů přibalených k appce. Díky tomu fungují offline a znějí stejně na každém zařízení. *Rozhodnuto s rodičem.*

Každé písmeno má ručně vyladěný text, aby znělo co nejvíc jako hláska („mmm“, „sss“, „ššš“). Hlásky, které samostatně vyslovit nejde (B, D, K…), zazní jako krátká slabika („bé“). Je to vědomý kompromis. Pokyn zní: „*M*… jako *myš*.“

Nahrávání vlastního hlasu rodičem přijde později (mimo v1). Zvukový systém musí umět u každého písmene přehrát nahrávku rodiče místo Zuzany.

## Jak se učí (herní smyčka)

1. **Seznámení s novým písmenem:** velké písmeno přes celou obrazovku, kamarádka ho „ukáže“, hlas řekne zvuk + slovo, obrázek. Dítě ťukne na písmeno a uslyší to znovu.
2. **Hra „Najdi písmeno“:** hlas řekne zvuk, na obrazovce jsou 2–3 bubliny (u jednorožce mráčky, u mořské panny mušle nebo bublinky) s písmeny. Dítě ťukne na správnou. Na začátku 2 možnosti, s pokrokem 3. Mezi možnostmi jsou i dříve naučená písmena (opakování).
3. **Krátké kolo:** asi 5–8 otázek, pak odměna a konec kola. Čtyřleté dítě vydrží pár minut.
4. **Kdy písmeno „umí“:** písmeno je naučené, když ho trefí správně napoprvé celkem 3×, klidně týž den (změna 2026-12-18 na přání rodiče: dřív muselo být rozloženo do 2 dnů a Dominik první den nerostl). Chybovaná písmena se vracejí častěji.
5. **Nové písmeno** přijde, když jsou předchozí naučená (nejvýš 3 rozpracovaná naráz).

## Hra kolem: rostoucí kamarádka + odměny

- Postavy mají předvyplněná jména: **jednorožec Dominik** (podle bratra) a **mořská panna Elen** (podle ní). Hlas je oslovuje jménem („Dominik vyrostl!“). Elen se objeví („vylíhne“), až Dominik doroste. Jména jdou změnit v rodičovském koutku. *Rozhodnuto s rodičem.*
- **Etapy růstu (každá postava 6):** vajíčko → miminko → malá → školačka → velká → dospělá s korunkou. Vajíčko se vylíhne hned u prvního naučeného písmene, pak roste zhruba každá 4 písmena a korunku dostane až se všemi svými písmeny (jednorožec: 1, 5, 9, 13, 16). Mořská panna obdobně. *Změna 2026-12-18.*
- **Odměna v každém kole:** za každou správnou odpověď hvězdička do kouzelné skleničky a na konci kola oslava. Žádné kolo nekončí „naprázdno“. *Moje volba.*
- **Za každé nové písmeno** (při prvním kole, kdy ho po seznámení správně najde) dostane jeden doplněk, takže už první den něco získá. **Růst postavy** se počítá z písmen naučených (podle bodu 4), takže je to ten dlouhodobý cíl. *Moje volba.*
- Doplněk: mašle, křídla, hvězdička na čelo, duhová hříva, třpytivý ocásek, perly… Doplňky si dítě ťukáním nasazuje a sundává na postavě.
- Až se objeví mořská panna, jednorožec nezmizí: na domově jde přepínat louka ↔ moře. Doplňky má každá postava vlastní (16 + 15). *Moje volba.*
- **Pokojíček/domov:** louka s duhou (jednorožec), korálový útes (mořská panna). Obrazovka s postavou je „domov“ appky.
- **Album písmen:** mřížka všech písmen; naučená svítí se zlatou hvězdou, nenaučená jsou šedá a zamčená. Ťuknutí na naučené písmeno ho přehraje.
- Oslavy: animace, konfety, hvězdičky, veselý zvuk. Žádné body ani skóre s čísly.

## Obrazovky

1. **Domov:** velká postava uprostřed, pozadí podle postavy. Velká tlačítka: ▶ Hrát, ⭐ Album, 👗 Šatník. Bez textu, jen ikony a hlas při ťuknutí.
2. **Seznámení s písmenem**
3. **Hra „Najdi písmeno“**
4. **Odměna** po kole (nový doplněk, případně růst postavy s velkou oslavou).
5. **Šatník:** doplňky k nasazení.
6. **Album písmen.**
7. **Rodičovský koutek:** skrytý, otevře se podržením rohu ~3 s. Umí: vybrat písmena, která už zná – ta půjdou v pořadí **jako první** a projdou hrou normálně (rychlé první úspěchy, žádné přeskakování růstu); resetovat postup, upravit jména postav, vypnout/zapnout hudbu.

## Grafika

- Vlastní **vektorové ilustrace (SVG)** kreslené v kódu: oblé tvary, pastelové barvy (růžová, levandulová, mátová, tyrkysová), třpytky, měkké stíny.
- Jednoduché animace: mrkání, pohupování, vlnění ocásku, poletující jiskry.
- Každá etapa růstu je samostatná varianta postavy, doplňky jsou vrstvy přes postavu.
- Písmo pro písmena: velké, oblé, dobře čitelné tiskací (bez patek).
- Kvalita: roztomilá a jednotná, ne úroveň animovaného filmu. Ilustrace musí jít později vyměnit za jiné (oddělené soubory nebo komponenty).

## Technika

- **Webová appka (PWA)** pro Safari na iPadu: manifest, ikona, service worker kvůli offline, režim na celou obrazovku po „Přidat na plochu“. Orientace na šířku i na výšku.
- Postup se ukládá v `localStorage` iPadu.
- Bez backendu. Hosting zdarma s https (např. GitHub Pages). Nasazení a přidání na plochu provedu s rodičem.
- Zabránit nechtěnému zoomu, posouvání a výběru textu, velké dotykové cíle (min. ~80 px).
- iOS dovolí zvuk až po prvním ťuknutí: úvodní obrazovka „ťukni na hvězdu“ zvuk odemkne.

## Zvažované cesty (Approaches)

- **A) Webová appka na plochu iPadu – zvoleno.** Funguje hned, offline, bez Apple účtu, jednoduché aktualizace. Grafika vlastní SVG, hlas iPadu.
- **B) Nativní SwiftUI appka.** Plynulejší, ale bez placeného účtu (99 USD/rok) se musí každých 7 dní znovu instalovat z Macu.
- **C) Herní engine (Godot/Unity).** Zbytečně těžké pro tento rozsah, horší dostání do iPadu.

Rodič zvolil A.

## Nechávám na stavitelovi

- Konkrétní framework (nebo čisté HTML/JS), struktura kódu, build.
- Přesné pořadí písmen a slova k nim (v duchu výše), seznam a vzhled doplňků.
- Hudba v pozadí (jemná, vypínatelná) a zvukové efekty, pokud jdou udělat bez stahování cizích souborů nejasné licence (např. generovat přes Web Audio).

## Stav

Návrh schválen rodičem 2026-12-18.

## Změny po prvním hraní (2026-12-18)

- Počet možností k výběru: 2 (méně než 4 písmena), 3, od odemčené poloviny abecedy (16 z 31) 4, od tří čtvrtin (24) 5.
- Nová písmena bez denního limitu (rozhodnutí rodiče).
- Na Dominikově louce je od začátku zavřená mušle; po ťuknutí se zachvěje a řekne, že v ní někdo spinká, dokud jednorožec nevyroste.
- Nové písmeno: úvod → obtahování 3× → puzzle ze 4 dílků → hledání (viz 2026-12-18-obtahovani-puzzle-design.md).
- Jednorožec už neroste: od začátku je dospělý (stupeň 4, bez korunky), aby na něm byly doplňky dobře vidět. Na domovské obrazovce je větší. Mořská panna se probudí, až jsou naučená všechna jednorožcova písmenka; její růst zůstává.
- Pomalé písmeno neblokuje: když 2 kola po sobě nepřijde nové písmeno (3 se ještě učí), přijde i tak; nejvýš 4 rozučená najednou. Rodičovská část ukazuje u písmen „umí ✓ / učí se n/3“ a proč nové nepřichází.
- Obtahování se vyhodnocuje, až prst 1,5 s odpočívá (nikdy během kreslení), uznává se 75 % tvaru, nápověda po 40 s, uznání i bez pokrytí po 90 s. Malé doplňky obou kamarádů jsou kresleny 1,3–2× větší. Y = Yetti 🏔️.
