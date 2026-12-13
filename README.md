# Losowanie · Święta 2026

Strona do rodzinnego losowania prezentów (Paweł, Ela, Ola, Olek, Henryka, Daniel). Budżet do 300 zł.

## Jak to działa
- Każdy dostaje prywatny link `…/#imie.KOD`, wchodzi i zdrapuje swój los.
- Nikt nie losuje siebie, nikt się nie powtarza, Ola zawsze kupuje dla mamy.
- Wynik każdej osoby jest zaszyfrowany (AES-GCM, klucz z jej 8-znakowego kodu przez PBKDF2, 250 000 iteracji)
  w pliku `dane.js`. Bez kodu nie da się go odczytać, nawet zaglądając w źródło strony.
- Wszystkie zaszyfrowane wpisy mają tę samą długość, więc po rozmiarze też nic nie widać.

## Ponowne losowanie
```
node narzedzia/losuj.mjs https://danmasteroo.github.io/losowanie-swieta-2026/
```
Tworzy nowy `dane.js` i `LINKI-DO-WYSLANIA.txt` (ten plik jest w .gitignore, nie wrzucać go do repo).

## Publikacja
GitHub → Settings → Pages → Deploy from branch → `main` / root.

## Zdjęcia
Wrzuć plik do `zdjecia/` i wpisz go w `app.js` w polu `photo`, np. `photo: "zdjecia/babcia.jpg"`.
