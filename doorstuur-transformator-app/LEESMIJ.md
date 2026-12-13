# Doorstuur Transformator app

Copyright (c) 13 december 2026 Terri Van der Wende

Een rustige, veilige app die je met één tik doorstuurt. Hij werkt op elke iPhone, iPad, Android-telefoon, Android-tablet, laptop (zoals MacBook, Windows-laptop, IdeaPad of Chromebook) en gewone computer, ook op oudere toestellen.

## Openen en op je beginscherm zetten

- Live adres: https://terrivanderwende.github.io/ai-tips-beginners/doorstuur-transformator-app/
- iPhone en iPad: open het adres in Safari, tik op Deel en kies Zet op beginscherm.
- Android: open het adres in Chrome, tik op het menu en kies Installeren of Toevoegen aan startscherm.
- Laptop of computer: klik in de adresbalk op Installeren, of zet een bladwijzer.
- Na de eerste keer openen werkt de app ook zonder internet.

## Wat zit erin (alles in één app)

1. **Doorsturen**: opent het deel-menu van het toestel (WhatsApp, Berichten, mail, AirDrop). Kent een ouder toestel dat menu niet, dan kopieert de app de link en kun je hem plakken.
2. **Bewaar los bestand**: slaat de hele app op als één bestand (doorstuur-transformator-app.html) dat je als bestand kunt doorsturen en zonder internet kunt openen.
3. **Automatisch aanpassen (de Transformator)**: herkent op het toestel zelf of het een telefoon, tablet of laptop/computer is. Daarna vraagt hij eerst: "Ja, pas automatisch aan" of "Nee, laat zoals het is". Alleen bij Ja worden knoppen, tekstgrootte, veilige schermranden en de uitleg aangepast.
4. **17 talen**: Nederlands (standaard), Engels, Duits, Frans, Spaans, Portugees, Italiaans, Pools, Turks, Arabisch (van rechts naar links), Oekraïens, Russisch, Chinees, Japans, Koreaans, Hindi en Indonesisch. De app kiest zelf de taal van het toestel; een andere taal wordt Engels.
5. **Thema & uiterlijk**: standaard de stijl van Terri (nachtblauw met babyblauw licht #90D8FC en warme blos), plus 12 sterrenbeeld-sfeerthema's met eigen tekening en grappige knipoog (voor de lol, geen voorspellingen), 6 kleuren, Prikkelarm, tik-tempo en Voorkeuren wissen. Er komt geen extra scherm over de app heen bij het openen.
6. **Vier onderdelen**: Taalhulp, Software Verbeteren, Makkelijk Leren met Terugblik, en Rust en Lichtbol.

## Veilig: verstoort je telefoon niet, en andersom ook niet

- Draait in het afgesloten vakje van de browser en vraagt nul rechten (geen camera, microfoon, locatie of contacten).
- Nul volgers, nul verzoeken naar buiten, nul persoonsgegevens. Alles zit in de app zelf.
- Voorkeuren staan alleen op het eigen toestel, met het voorvoegsel dta_terri_v1_. Staat opslaan uit, dan onthoudt de app het alleen even tijdelijk.
- Elke stap die op een toestel mis kan gaan, wordt netjes opgevangen.

## Bestanden

- index.html: de hele app in één bestand
- doorstuur_transformator_app_los.html: dezelfde app als los bestand om door te sturen
- manifest.webmanifest en sw.js: zorgen dat de app op het beginscherm kan en zonder internet werkt
- icon-192.png, icon-512.png, apple-touch-icon.png: eigen icoontjes
- test_doorstuur_app.py en test_browser.mjs: de controles
- SHA256SUMS: vingerafdrukken van alle bestanden

## Later voor Blauw 467

Deze app kan later ook gebouwd worden voor Terri's eigen grote systeem **Blauw 467**: in **tik** of in **oercode**, wat op dat moment het beste past. De onderdelen (Doorsturen, Transformator met toestemming, talen, thema's en de vier onderdelen) zijn daarvoor bewust klein en los van elkaar gehouden.

## Controleren

    python3 test_doorstuur_app.py
    python3 /workspace/foutenwijzer/kern.py controleer /workspace/doorstuur_transformator_app
