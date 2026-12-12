# GPEva – generator promptów dla Claude

Aplikacja PWA (czysty HTML/CSS/JS), działa offline i instaluje się na Androidzie. Dane zostają w telefonie.

## Darmowa publikacja (GitHub Pages) i instalacja na Androidzie

1. Załóż darmowe konto na github.com i utwórz **publiczne** repozytorium, np. `gpeva`.
2. W repozytorium kliknij **Add file → Upload files**, wybierz wszystkie 9 plików aplikacji (bez podfolderów: `index.html` i ikony leżą obok siebie) i kliknij **Commit changes**.
3. Wejdź w **Settings → Pages**, w sekcji „Branch” wybierz `main` i `/ (root)`, kliknij **Save**.
4. Po 1–2 minutach aplikacja będzie pod adresem `https://TWOJA-NAZWA.github.io/gpeva/`.
5. Otwórz ten adres w **Chrome** na Androidzie.
6. Menu **⋮ → Zainstaluj aplikację** (lub **Dodaj do ekranu głównego**). Gotowe – GPEva działa też bez internetu.

Nazwy modeli, szablony, wskazówki i programy edytujesz w `data.js`. Po każdej zmianie plików podbij wersję `CACHE` w `sw.js`, aby telefon pobrał nowe pliki.
