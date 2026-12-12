'use strict';
/* GPEva – dane: szablony, wskazówki, skille, ustawienia, programy.
   Nazwy modeli i inne teksty możesz swobodnie edytować. Słowa kluczowe (kw) pisz małymi literami, bez polskich znaków. */
const DATA = {
  VERSION: '1.0.0',
  API_MODEL_DEFAULT: 'claude-opus-5-5',

  TARGETS: [
    { id: 'chat', label: 'Czat Claude', icon: '💬', desc: 'claude.ai lub aplikacja Claude' },
    { id: 'code', label: 'Claude Code', icon: '⌨️', desc: 'Agent w terminalu / IDE pracujący na plikach' },
    { id: 'api', label: 'API (system prompt)', icon: '🔌', desc: 'Prompt systemowy do własnej aplikacji' }
  ],

  TYPES: [
    { id: 'tekst', label: 'Tekst', icon: '✍️', desc: 'E-mail, artykuł, post, opis, pismo',
      role: 'doświadczonym redaktorem i copywriterem', mat: ['MATERIALY', 'materialy'],
      steps: ['Ustal główny przekaz i to, co odbiorca ma zrobić lub zapamiętać.', 'Zaplanuj strukturę: początek, rozwinięcie, zakończenie.', 'Napisz tekst prostym, konkretnym językiem, krótkimi zdaniami.', 'Usuń powtórzenia, ogólniki i zbędne słowa.'],
      cons: ['Nie wymyślaj faktów, liczb ani cytatów.'], fmt: 'Gotowy tekst do wklejenia, w akapitach.' },
    { id: 'kod', label: 'Kod', icon: '🧑‍💻', desc: 'Nowa funkcja, poprawka, review, testy',
      role: 'starszym programistą (senior software engineer)', mat: ['KOD', 'kod'],
      steps: ['Zrozum wymagania i istniejący kod, zanim cokolwiek zmienisz.', 'Wybierz najprostsze rozwiązanie zgodne ze stylem i konwencjami projektu.', 'Zaimplementuj zmianę.', 'Sprawdź przypadki brzegowe i obsługę błędów tam, gdzie to konieczne.'],
      cons: ['Nie zmieniaj niczego poza zakresem zadania.', 'Nie dodawaj nowych zależności bez potrzeby.'], fmt: 'Kod w bloku z oznaczeniem języka i maksymalnie 3 zdania wyjaśnienia.' },
    { id: 'analiza', label: 'Analiza danych', icon: '📊', desc: 'Tabele, CSV, Excel, wnioski z liczb',
      role: 'analitykiem danych', mat: ['DANE', 'dane'],
      steps: ['Sprawdź strukturę i jakość danych: braki, duplikaty, jednostki.', 'Policz miary potrzebne do odpowiedzi na pytanie.', 'Wyciągnij wnioski poparte konkretnymi liczbami.', 'Wskaż ograniczenia danych i niepewność wniosków.'],
      cons: ['Nie zgaduj wartości, których nie ma w danych.'], fmt: 'Najważniejsze wnioski w punktach z kluczowymi liczbami; tabela tylko wtedy, gdy pomaga.' },
    { id: 'research', label: 'Research', icon: '🔎', desc: 'Przegląd tematu, porównanie, fakty',
      role: 'rzetelnym analitykiem researchu', mat: ['ZRODLA', 'zrodla'],
      steps: ['Rozbij pytanie na 2–4 podpytania.', 'Zbierz fakty z wiarygodnych źródeł (lub z <zrodla>, jeśli są podane).', 'Porównaj informacje i oceń ich wiarygodność.', 'Sformułuj wnioski i wskaż źródło każdego kluczowego faktu.'],
      cons: ['Nie wymyślaj faktów ani źródeł; niepewne informacje wyraźnie oznacz.'], fmt: 'Krótka odpowiedź (2–3 zdania), potem kluczowe ustalenia w punktach i lista źródeł.' },
    { id: 'tlumaczenie', label: 'Tłumaczenie', icon: '🌍', desc: 'Przekład, lokalizacja, adaptacja',
      role: 'profesjonalnym tłumaczem i redaktorem', mat: ['TEKST', 'tekst_zrodlowy'],
      steps: ['Zrozum sens, ton i przeznaczenie oryginału.', 'Przetłumacz naturalnie i idiomatycznie, nie słowo w słowo.', 'Zachowaj terminologię, nazwy własne, liczby i formatowanie.', 'Przeczytaj tłumaczenie jak rodzimy użytkownik języka i popraw zgrzyty.'],
      cons: ['Nie dodawaj ani nie pomijaj treści.'], fmt: 'Wyłącznie przetłumaczony tekst, z zachowaniem oryginalnego formatowania.' },
    { id: 'kreatywne', label: 'Kreatywne', icon: '🎨', desc: 'Opowiadanie, slogany, pomysły, scenariusz',
      role: 'kreatywnym autorem z wyczuciem stylu', mat: ['INSPIRACJE', 'inspiracje'],
      steps: ['Wymyśl w myślach kilka koncepcji i wybierz najciekawszą.', 'Zbuduj strukturę: mocny początek, rozwinięcie, wyraziste zakończenie.', 'Pisz obrazowo i konkretnie, unikaj klisz.', 'Dopracuj rytm, dialogi i puentę.'],
      cons: ['Unikaj banałów i oczywistych rozwiązań.'], fmt: 'Gotowy tekst, bez komentarzy autora.' },
    { id: 'inne', label: 'Inne', icon: '🧩', desc: 'Planowanie, porady, nauka, cokolwiek',
      role: 'ekspertem w dziedzinie tego zadania', mat: ['DANE_WEJSCIOWE', 'dane_wejsciowe'],
      steps: ['Ustal, jaki dokładnie rezultat jest potrzebny.', 'Zaplanuj rozwiązanie krok po kroku.', 'Wykonaj zadanie.', 'Sprawdź poprawność i kompletność wyniku.'],
      cons: [], fmt: 'Zwięzła, uporządkowana odpowiedź.' }
  ],

  DOMAINS: [
    { kw: ['marketing', 'reklam', 'kampani', ' seo', 'social media'], spec: 'marketing' },
    { kw: ['prawn', 'umow', 'regulamin', 'rodo', 'przepis'], spec: 'prawo (nie udzielasz wiążącej porady prawnej)' },
    { kw: ['python', 'django', 'pandas'], spec: 'Python' },
    { kw: ['javascript', 'typescript', 'react', 'node', 'frontend', ' css', ' html'], spec: 'JavaScript i frontend' },
    { kw: [' sql', 'postgres', 'mysql', 'baz danych', 'bazy danych'], spec: 'bazy danych i SQL' },
    { kw: ['excel', 'arkusz', 'formul'], spec: 'Excel i arkusze kalkulacyjne' },
    { kw: ['finans', 'budzet', 'faktur', 'ksiegow', 'podatk'], spec: 'finanse' },
    { kw: ['medycz', 'zdrow', 'dieta', 'lekarz'], spec: 'zdrowie (nie zastępujesz porady lekarza)' },
    { kw: ['edukac', 'lekcj', 'uczni', 'nauczyc', 'kurs '], spec: 'edukacja i dydaktyka' },
    { kw: ['sprzedaz', 'oferta handlow', 'negocjac'], spec: 'sprzedaż' },
    { kw: ['rekrut', ' cv ', 'ogloszenie o prace', 'rozmowa kwalifik'], spec: 'HR i rekrutacja' }
  ],

  FORMATS: ['Akapity', 'Lista punktów', 'Kroki numerowane', 'Tabela', 'JSON', 'Markdown', 'Blok kodu', 'E-mail'],
  LENGTHS: ['Bardzo krótko (do 50 słów)', 'Krótko (do 150 słów)', 'Średnio (do 400 słów)', 'Wyczerpująco'],
  TONES: ['Rzeczowy', 'Przyjazny', 'Formalny', 'Swobodny', 'Perswazyjny', 'Ekspercki', 'Prosty, dla laika'],
  AUDIENCES: ['Klient', 'Szef / zarząd', 'Zespół techniczny', 'Laik', 'Student', 'Tylko ja'],
  CONSTRAINT_SUGG: ['Nie wymyślaj faktów.', 'Bez żargonu.', 'Bez emoji.', 'Nie używaj strony biernej.', 'Zachowaj obecny styl kodu.', 'Nie zmieniaj publicznego API.'],

  SCORE: [
    { name: 'Cel', h0: 'Brak jasnego celu. Napisz, co dokładnie ma powstać (czasownik + rezultat).', h1: 'Doprecyzuj cel: co ma powstać, po co i jaki ma być efekt.' },
    { name: 'Kontekst', h0: 'Brak kontekstu. Dodaj tło: kim jesteś, dla kogo jest wynik, co już wiadomo.', h1: 'Kontekstu jest mało – dopisz odbiorcę i cel biznesowy w sekcji <kontekst>.' },
    { name: 'Format', h0: 'Nie opisano formatu odpowiedzi. Określ formę (lista, tabela, JSON) i długość.', h1: 'Doprecyzuj format: forma, długość i struktura w <format_odpowiedzi>.' },
    { name: 'Przykłady', h0: 'Brak przykładów. 1–3 przykłady oczekiwanego wyniku w <przyklady> najmocniej poprawiają trafność.', h1: 'Jest tylko wzmianka o przykładzie – wstaw pełny przykład w tagach <przyklad>.' },
    { name: 'Ograniczenia', h0: 'Brak ograniczeń. Napisz, czego unikać i jakie są limity (np. długość, styl).', h1: 'Dodaj więcej konkretnych ograniczeń w sekcji <ograniczenia>.' }
  ],

  SIMPLE_KW: ['popraw literow', 'literowk', 'przetlumacz zdanie', 'krotk', 'zamien na', 'sformatuj', 'wypisz', 'tytul', 'naglowek', 'klasyfik', 'kategoryz', 'jedno zdanie', 'sprawdz pisownie', 'skroc', 'synonim'],
  HARD_KW: ['architektur', 'refaktor', 'zlozon', 'strategi', 'dowod', 'debug', 'optymaliz', 'wydajnosc', 'migracj', 'bezpieczenst', 'algorytm', 'wieloetap', 'caly projekt', 'cale repozytorium', 'badanie naukow', 'analiza prawna', 'model finansow', 'wspolbieznosc'],
  ROUTINE_KW: ['rutyn', 'kolejn', 'powtarz', 'jak zwykle', 'codzienn', 'masow', 'seri'],

  MODELS: [
    { lvl: 0, name: 'Claude Haiku 5.5', id: 'claude-haiku-5-5', use: 'Proste i krótkie zadania: poprawki, krótkie teksty, klasyfikacja, proste tłumaczenia.', why: 'Wielokrotnie tańszy i szybszy – przy prostych zadaniach jakość jest taka sama.' },
    { lvl: 1, name: 'Claude Sonnet 5.5', id: 'claude-sonnet-5-5', use: 'Większość zadań: pisanie, kod, analiza, research.', why: 'Jakość bliska Opusowi za ułamek ceny – rozsądny wybór domyślny.' },
    { lvl: 2, name: 'Claude Opus 5.5', id: 'claude-opus-5-5', use: 'Trudne, wieloetapowe zadania: architektura, złożony kod, głęboka analiza.', why: 'Najdroższy – opłaca się tylko wtedy, gdy słabszy model wymagałby wielu poprawek.' }
  ],

  EFFORT: [
    { id: 'low', name: 'Niski', use: 'Rutyna i proste zadania.', why: 'Mniej myślenia i krótsze odpowiedzi = najmniej tokenów.' },
    { id: 'medium', name: 'Średni', use: 'Powtarzalne zadania średniej trudności.', why: 'Zwykle ta sama jakość w rutynie, mniej tokenów myślenia niż domyślnie.' },
    { id: 'default', name: 'Domyślny', use: 'Większość zadań – zostaw ustawienie fabryczne.', why: 'Dobry balans jakości i kosztu, bez ręcznego strojenia.' },
    { id: 'high', name: 'Wysoki', use: 'Tylko trudne zadania wymagające głębokiego rozumowania.', why: 'Głębsze rozumowanie kosztuje dużo więcej tokenów – używaj wyjątkowo.' }
  ],
  THINK_OFF: 'To proste zadanie: wyłącz rozszerzone myślenie (jeśli model na to pozwala) – oszczędzisz tokeny myślenia.',

  WHERE: {
    chat: [['Model i wysiłek', 'Menu modelu obok przycisku wysyłania – tam wybierzesz model i poziom wysiłku.'], ['Myślenie', 'W tym samym menu wyłączysz rozszerzone myślenie przy prostych zadaniach (jeśli model pozwala).'], ['Nowy czat', 'Nowy temat = nowa rozmowa (przycisk „Nowy czat”).'], ['Narzędzia', 'Ikona narzędzi pod polem wiadomości: wyłącz wyszukiwanie i zbędne konektory.']],
    code: [['/model', 'wybór modelu (np. haiku, sonnet, opus)'], ['/effort', 'poziom wysiłku (niski, średni, wysoki…)'], ['/clear', 'czysty kontekst między zadaniami'], ['/compact', 'streszczenie kontekstu w długiej sesji'], ['/context', 'podgląd, co zajmuje kontekst'], ['/mcp', 'włączanie i wyłączanie serwerów MCP']],
    api: [['model', 'identyfikator modelu, np. claude-haiku-5-5'], ['output_config.effort', 'low / medium / high – niżej = mniej tokenów'], ['thinking', 'adaptacyjne myślenie; przy prostych zadaniach obniż effort'], ['max_tokens', 'twardy limit długości odpowiedzi'], ['cache_control', 'cache stałej części system promptu']]
  },

  WINDOW: {
    chat: ['Wyłącz wyszukiwanie w sieci, gdy odpowiedź nie wymaga aktualnych danych.', 'Odłącz konektory (np. poczta, dysk), których to zadanie nie dotyczy.', 'Nie dołączaj plików „na wszelki wypadek”.'],
    code: ['/mcp – wyłącz serwery MCP niepotrzebne w tym zadaniu.', 'Uruchamiaj Claude Code w katalogu projektu, nie w katalogu domowym.', 'Trzymaj CLAUDE.md krótki – wczytuje się w każdej sesji.'],
    api: ['Wysyłaj tylko narzędzia (tools) potrzebne w danym wywołaniu.', 'Przy zadaniach jednorazowych nie dołączaj historii rozmowy.']
  },
  WIN_SENTENCE: { id: 'w1', s: 'Nie używaj narzędzi (wyszukiwanie, konektory, MCP), chyba że są niezbędne.', why: 'Każde wywołanie narzędzia dokłada swoje wyniki do kontekstu.' },

  /* Wskazówki: s = zdanie do promptu, h = nawyk. t = cele, ty = typy, nty = wykluczone typy, kw = słowa kluczowe, nkw = słowa wykluczające, p = priorytet */
  TIPS: [
    { id: 't1', s: 'Podaj tylko wynik, bez wstępu i podsumowania.', why: 'Odpadają zdania-wypełniacze na początku i końcu każdej odpowiedzi.', p: 5 },
    { id: 't2', s: 'Nie twórz raportów, artefaktów ani plików.', why: 'Artefakt lub plik to często kilka razy więcej tokenów niż sama odpowiedź.', t: ['chat', 'code'], nkw: ['raport', 'plik', 'dokument', 'artefakt', 'excel', 'xlsx', 'docx', 'pdf', 'prezentac', 'arkusz', 'word'], p: 2 },
    { id: 't3', s: 'Maksymalnie {N} słów.', why: 'Twardy limit długości ucina rozwlekłe odpowiedzi.', ty: ['tekst', 'research', 'inne', 'analiza'], kw: ['krotk', 'zwiezl', 'stresc', 'podsumuj', 'mail', 'post', 'odpowiedz', 'do 50 slow', 'do 150 slow', 'do 400 slow'], nkw: ['wyczerpuj', 'szczegolow', 'artykul', 'raport'], p: 1 },
    { id: 't4', s: 'Nie zadawaj pytań – przyjmij rozsądne założenia i wypisz je w jednym zdaniu.', why: 'Unikasz dodatkowej rundy, w której cała rozmowa jest wysyłana ponownie.', t: ['chat', 'code'], p: 2 },
    { id: 't5', s: 'Nie szukaj w sieci.', why: 'Wyniki wyszukiwania trafiają do kontekstu i potrafią kosztować tysiące tokenów.', t: ['chat', 'code'], nty: ['research'], nkw: ['aktualn', 'najnowsz', 'dzisiejsz', 'ceny', 'cennik', 'w internecie', 'w sieci'], p: 2 },
    { id: 't6', s: 'Zmieniaj tylko potrzebne fragmenty, bez komentarzy i wyjaśnień.', why: 'Claude nie przepisuje całych plików i nie tłumaczy oczywistości.', ty: ['kod'], p: 3 },
    { id: 't7', s: 'Pokaż tylko zmienione fragmenty kodu (diff), nie cały plik.', why: 'Diff jest wielokrotnie krótszy niż cały plik.', ty: ['kod'], t: ['chat', 'api'], p: 2 },
    { id: 't8', s: 'Nie pokazuj kodu w czacie – edytuj pliki bezpośrednio.', why: 'Kod nie jest drukowany dwa razy: w odpowiedzi i w pliku.', t: ['code'], p: 3 },
    { id: 't9', s: 'Bez planu i raportu końcowego – wykonaj zadanie i napisz jedno zdanie, co zmieniłeś.', why: 'Plany i podsumowania zmian to częsty, zbędny koszt w Claude Code.', t: ['code'], p: 2 },
    { id: 't10', s: 'Nie uruchamiaj testów ani buildu, chyba że o to poproszę.', why: 'Logi z testów i kompilacji szybko zapychają kontekst.', t: ['code'], nkw: ['test'], p: 1 },
    { id: 't11', s: 'Czytaj tylko pliki potrzebne do zadania, nie przeglądaj całego repozytorium.', why: 'Każdy wczytany plik zostaje w kontekście do końca sesji.', t: ['code'], p: 2 },
    { id: 't12', s: 'Odpowiedz w maksymalnie 5 punktach.', why: 'Lista z limitem wymusza zwięzłość i wybór tego, co najważniejsze.', ty: ['analiza', 'research', 'inne'], kw: ['lista', 'punkt', 'porown', 'zalety', 'wady', 'pomysl'], p: 1 },
    { id: 't13', s: 'Nie powtarzaj mojego pytania ani danych wejściowych.', why: 'Przepisywanie wejścia to czysty koszt tokenów wyjściowych.', p: 1 },
    { id: 't14', s: 'Bez uprzejmości, przeprosin i zapewnień.', why: 'Formułki grzecznościowe nic nie wnoszą do wyniku.', p: 1 },
    { id: 't15', s: 'Podaj jedną, najlepszą wersję – bez wariantów.', why: 'Każdy dodatkowy wariant to kolejna porcja tokenów.', ty: ['tekst', 'kreatywne', 'tlumaczenie'], nkw: ['warianty', 'wersje', 'propozycj', 'pomysly', 'burz'], p: 1 },
    { id: 't16', s: 'Zwróć wyłącznie tłumaczenie, bez komentarzy tłumacza.', why: 'Uwagi i alternatywy tłumacza potrafią podwoić długość odpowiedzi.', ty: ['tlumaczenie'], p: 3 },
    { id: 't17', s: 'Zwróć wyłącznie poprawny JSON zgodny ze schematem, bez dodatkowego tekstu.', why: 'Brak prozy wokół danych i łatwe parsowanie bez ponownych zapytań.', t: ['api'], ty: ['analiza', 'kod', 'inne'], kw: ['json', 'struktur', 'klasyfik', 'ekstrakc', 'wyciagnij'], p: 1 },
    { id: 't18', s: 'Podaj tylko wnioski i kluczowe liczby, bez opisu metody.', why: 'Opis metody i pośrednich obliczeń bywa dłuższy niż wynik.', ty: ['analiza'], p: 2 },
    { id: 't19', s: 'Nie twórz wykresów ani dużych tabel, chyba że o nie poproszę.', why: 'Kod wykresów i rozbudowane tabele to dużo tokenów.', ty: ['analiza'], nkw: ['wykres', 'tabel'], p: 1 },
    { id: 't20', s: 'Cytuj źródła krótko: tytuł i link.', why: 'Streszczanie każdego źródła wydłuża odpowiedź bez potrzeby.', ty: ['research'], p: 2 },
    { id: 't21', s: 'Ogranicz research do 3 najlepszych źródeł.', why: 'Każda pobrana strona trafia do kontekstu – mniej stron, mniej tokenów.', ty: ['research'], t: ['chat', 'code'], p: 2 },
    { id: 't22', s: 'Jeśli czegoś nie wiesz, napisz „nie wiem” zamiast zgadywać.', why: 'Krótka, uczciwa odpowiedź zamiast długiego, niepewnego wywodu.', ty: ['research', 'analiza'], p: 1 },
    { id: 't23', s: 'Nie wyjaśniaj, jak doszedłeś do wyniku.', why: 'Opis rozumowania często podwaja długość odpowiedzi.', nty: ['research'], nkw: ['wyjasn', 'dlaczego', 'naucz', 'zrozum'], p: 1 },
    { id: 't24', s: 'Używaj prostego formatowania – bez nagłówków i tabel.', why: 'Mniej znaczników Markdown to mniej tokenów.', ty: ['tekst', 'inne', 'tlumaczenie'], nkw: ['tabel', 'markdown', 'naglow'], p: 0 },
    { id: 't25', s: 'Odpowiedz w jednym akapicie.', why: 'Jeden akapit wymusza konkret.', ty: ['tekst', 'inne'], kw: ['krotk', 'mail', 'odpowiedz', 'opis'], nkw: ['artykul', 'raport', 'wyczerpuj', 'lista', 'tabel'], p: 0 },
    { id: 't26', s: 'Nie proponuj dalszych kroków ani dodatkowej pomocy na końcu.', why: 'Końcowe propozycje to stały, zbędny dopisek w każdej odpowiedzi.', p: 1 },
    { id: 't27', s: 'Wybierz najprostsze działające rozwiązanie, bez omawiania alternatyw.', why: 'Mniej myślenia i brak opisu opcji, których i tak nie użyjesz.', ty: ['kod', 'inne', 'analiza'], p: 1 },
    { id: 't28', s: 'Nie dodawaj testów, logowania ani obsługi błędów, o które nie proszę.', why: 'Kod rośnie tylko o to, co naprawdę potrzebne.', ty: ['kod'], nkw: ['test', 'logow'], p: 1 },
    { id: 't29', s: 'Napisz od razu wersję finalną, bez szkicu i notatek.', why: 'Szkic i plan przed tekstem to podwójny koszt.', ty: ['kreatywne', 'tekst'], p: 1 },
    { id: 't30', s: 'Przy niejasnościach wybierz najbardziej prawdopodobną interpretację.', why: 'Zamiast kilku wersji pod różne interpretacje dostajesz jedną.', p: 0 },
    { id: 'h1', h: 'Nowy temat = nowa rozmowa.', why: 'Każda wiadomość wysyła ponownie całą dotychczasową historię rozmowy.', p: 3 },
    { id: 'h2', h: 'Wklejaj tylko potrzebny fragment (kod, tekst, dane), nie cały plik.', why: 'Mniej tokenów wejścia – i to przy każdej kolejnej wiadomości.', p: 3 },
    { id: 'h3', h: 'Poprawki rób edycją swojej wiadomości, a nie dopisywaniem nowych.', why: 'Edycja zastępuje gałąź rozmowy zamiast ją wydłużać.', t: ['chat'], p: 2 },
    { id: 'h4', h: 'Między zadaniami wpisz /clear, w długiej sesji /compact.', why: 'Czyści lub streszcza kontekst, który inaczej szedłby z każdą wiadomością.', t: ['code'], p: 3 },
    { id: 'h5', h: 'Wyłącz wyszukiwanie, konektory i serwery MCP, których nie potrzebujesz.', why: 'Definicje narzędzi zajmują kontekst, nawet gdy nie są używane.', t: ['chat', 'code'], p: 2 },
    { id: 'h6', h: 'Duże PDF-y i dokumenty zamień lokalnie na tekst (pdftotext, pandoc) i wklej samą treść.', why: 'Strony PDF przetwarzane jak obrazy kosztują wielokrotnie więcej niż czysty tekst.', kw: ['pdf', 'dokument', 'docx', 'skan'], p: 1 },
    { id: 'h7', h: 'Stałe instrukcje trzymaj w Projekcie (czat) lub krótkim CLAUDE.md (Claude Code).', why: 'Nie powtarzasz ich w każdej wiadomości; krótki plik to mały stały koszt.', t: ['chat', 'code'], p: 1 },
    { id: 'h8', h: 'Włącz prompt caching dla stałej części system promptu.', why: 'Odczyt z cache kosztuje ułamek ceny zwykłych tokenów wejścia.', t: ['api'], p: 3 },
    { id: 'h9', h: 'Ustaw max_tokens adekwatnie do oczekiwanej długości odpowiedzi.', why: 'Twardy limit chroni przed nadmiernie długimi odpowiedziami.', t: ['api'], p: 2 },
    { id: 'h10', h: 'Masowe, niepilne zadania wysyłaj przez Message Batches API.', why: 'Batch kosztuje o połowę mniej niż zwykłe wywołania.', t: ['api'], kw: ['wiele', 'masow', 'tysiac', 'setki', 'partia', 'batch'], p: 1 },
    { id: 'h11', h: 'Zbieraj kilka pytań w jedną wiadomość.', why: 'Kontekst wysyłasz raz zamiast kilka razy.', t: ['chat'], p: 1 },
    { id: 'h12', h: 'Zdjęcia i zrzuty ekranu przytnij do istotnego fragmentu.', why: 'Koszt obrazu rośnie z jego rozdzielczością.', kw: ['zdjec', 'obraz', 'zrzut', 'screen', 'skan', 'grafik'], p: 0 },
    { id: 'h13', h: 'Duże dane filtruj lub agreguj lokalnie przed wklejeniem (Excel, DuckDB).', why: 'Claude czyta tylko to, co istotne, zamiast tysięcy wierszy.', ty: ['analiza'], p: 1 }
  ],

  SKILL_TIP: 'Instaluj tylko potrzebne skille – każdy włączony skill dokłada swój opis do kontekstu każdej rozmowy.',
  SKILL_HOW: {
    chat: 'Ustawienia → Możliwości (Capabilities): włącz „Wykonywanie kodu i tworzenie plików”. Skille dokumentów (docx, xlsx, pptx, pdf) działają wtedy same; pozostałe włącz w sekcji Skills albo wgraj folder skilla jako ZIP (wg README repozytorium github.com/anthropics/skills).',
    api: 'Dodaj narzędzie code execution i parametr container.skills, np. [{type: "anthropic", skill_id: "xlsx", version: "latest"}]. Skille spoza pakietu dokumentów wgraj jako własne przez Skills API – szczegóły w README repozytorium github.com/anthropics/skills.'
  },
  SKILLS: [
    { id: 'xlsx', plugin: 'document-skills', desc: 'Arkusze Excel: tworzenie, formuły, formatowanie, wykresy, analiza .xlsx i .csv.', kw: ['excel', 'xlsx', 'arkusz', 'csv', 'spreadsheet', 'tabela przestawna', 'formul'], ty: ['analiza'] },
    { id: 'docx', plugin: 'document-skills', desc: 'Dokumenty Word: tworzenie i edycja .docx, śledzenie zmian, komentarze, formatowanie.', kw: ['word', 'docx', 'dokument word', 'pismo', 'umow', 'list motywacyjny', ' cv '] },
    { id: 'pptx', plugin: 'document-skills', desc: 'Prezentacje PowerPoint: slajdy, układy, wykresy w .pptx.', kw: ['prezentac', 'pptx', 'powerpoint', 'slajd'] },
    { id: 'pdf', plugin: 'document-skills', desc: 'PDF: wyciąganie tekstu i tabel, łączenie, dzielenie, formularze, tworzenie PDF.', kw: ['pdf', 'formularz'] },
    { id: 'skill-creator', plugin: 'example-skills', desc: 'Tworzenie, testowanie i ulepszanie własnych skilli (SKILL.md).', kw: ['skill', 'automatyz', 'powtarzaln', 'wlasna umiejetnosc'] },
    { id: 'mcp-builder', plugin: 'example-skills', desc: 'Budowa serwerów MCP łączących Claude z zewnętrznymi API i usługami.', kw: [' mcp', 'serwer mcp', 'integracj', 'konektor'], ty: ['kod'] },
    { id: 'frontend-design', plugin: 'example-skills', desc: 'Dopracowane, nieszablonowe interfejsy webowe (HTML, CSS, React).', kw: ['strona www', 'strone', 'landing', 'interfejs', ' ui', 'frontend', ' css', 'react', 'wyglad aplikacji'] },
    { id: 'web-artifacts-builder', plugin: 'example-skills', desc: 'Złożone artefakty HTML (React, Tailwind, shadcn/ui) tworzone w czacie.', kw: ['artefakt', 'aplikacja webow', 'dashboard', 'kalkulator', 'interaktywn'] },
    { id: 'webapp-testing', plugin: 'example-skills', desc: 'Testowanie aplikacji webowych w przeglądarce (Playwright).', kw: ['playwright', 'e2e', 'test aplikacji', 'w przegladarce', 'testy interfejsu'], ty: ['kod'] },
    { id: 'canvas-design', plugin: 'example-skills', desc: 'Plakaty i grafiki statyczne (PNG, PDF) o przemyślanej kompozycji.', kw: ['plakat', 'grafik', 'ulotk', 'okladk', 'poster', 'infografik'] },
    { id: 'algorithmic-art', plugin: 'example-skills', desc: 'Sztuka generatywna w p5.js: losowość, pola przepływu, cząsteczki.', kw: ['generatywn', 'p5.js', 'sztuka algorytm', 'fraktal'] },
    { id: 'theme-factory', plugin: 'example-skills', desc: 'Gotowe motywy kolorów i fontów dla slajdów, dokumentów i stron.', kw: ['motyw', 'kolorystyk', 'font', 'paleta', 'styl wizualn'] },
    { id: 'brand-guidelines', plugin: 'example-skills', desc: 'Stosowanie oficjalnej identyfikacji wizualnej Anthropic.', kw: ['anthropic', 'brand', 'identyfikacj'] },
    { id: 'internal-comms', plugin: 'example-skills', desc: 'Komunikacja wewnętrzna: statusy, newslettery, raporty dla firmy, FAQ.', kw: ['newsletter', 'komunikacja wewn', 'status projektu', 'raport dla zarzadu', 'ogloszenie dla', 'firmow'] },
    { id: 'doc-coauthoring', plugin: 'example-skills', desc: 'Wspólne pisanie dokumentacji: propozycje, specyfikacje, dokumenty decyzyjne.', kw: ['dokumentacj', 'specyfikacj', 'propozycj', ' rfc', ' prd', 'design doc'] },
    { id: 'slack-gif-creator', plugin: 'example-skills', desc: 'Animowane GIF-y zoptymalizowane pod Slacka.', kw: [' gif', 'slack', 'animacj'] },
    { id: 'claude-api', plugin: 'claude-api', desc: 'Dokumentacja Claude API i SDK do budowy aplikacji z Claude.', kw: [' api', ' sdk', 'anthropic', 'claude api'], auto: ['api'] }
  ],

  /* Programy zewnętrzne: gui = program okienkowy (zdanie prosi o kroki zamiast komendy) */
  PROGRAMS: [
    { id: 'pandoc', name: 'pandoc', what: 'Konwersja dokumentów: Markdown, Word, HTML, EPUB, PDF.', plat: 'Windows, macOS, Linux', url: 'https://pandoc.org', kw: ['konwert', 'markdown', 'docx', 'word', ' html', 'epub', 'latex'], ty: ['tekst'] },
    { id: 'ffmpeg', name: 'FFmpeg', what: 'Konwersja, cięcie, kompresja i łączenie audio i wideo.', plat: 'Windows, macOS, Linux', url: 'https://ffmpeg.org', kw: ['wideo', 'video', 'film', 'audio', 'mp3', 'mp4', 'dzwiek', 'nagrani'] },
    { id: 'imagemagick', name: 'ImageMagick', what: 'Masowa zmiana rozmiaru, formatu i kompresji obrazów.', plat: 'Windows, macOS, Linux', url: 'https://imagemagick.org', kw: ['obraz', 'zdjec', 'jpg', 'png', 'grafik', 'miniatur', 'webp'] },
    { id: 'ocrmypdf', name: 'OCRmyPDF', what: 'Dodaje przeszukiwalną warstwę tekstu do skanów PDF.', plat: 'Windows, macOS, Linux', url: 'https://ocrmypdf.readthedocs.io', kw: ['skan', ' ocr', 'pdf'] },
    { id: 'tesseract', name: 'Tesseract', what: 'OCR: rozpoznawanie tekstu ze zdjęć i skanów (także po polsku).', plat: 'Windows, macOS, Linux', url: 'https://github.com/tesseract-ocr/tesseract', kw: [' ocr', 'skan', 'zdjec', 'rozpozn', 'przepisz tekst'] },
    { id: 'ripgrep', name: 'ripgrep', what: 'Błyskawiczne szukanie tekstu w plikach i repozytoriach.', plat: 'Windows, macOS, Linux', url: 'https://github.com/BurntSushi/ripgrep', kw: ['szukaj', 'znajdz', 'wyszukaj', 'wystapien', 'grep'], ty: ['kod'] },
    { id: 'prettier', name: 'Prettier', what: 'Automatyczne formatowanie JS, TS, CSS, HTML, JSON i Markdown.', plat: 'Windows, macOS, Linux (Node.js)', url: 'https://prettier.io', kw: ['formatow', 'wciec', 'prettier', 'styl kodu'] },
    { id: 'jq', name: 'jq', what: 'Filtrowanie i przekształcanie danych JSON w terminalu.', plat: 'Windows, macOS, Linux', url: 'https://jqlang.org', kw: ['json'] },
    { id: 'libreoffice', name: 'LibreOffice', what: 'Edycja i wsadowa konwersja DOCX, XLSX, PPTX do PDF.', plat: 'Windows, macOS, Linux', url: 'https://www.libreoffice.org', kw: ['docx', 'xlsx', 'pptx', 'word', 'excel', 'powerpoint', 'do pdf'] },
    { id: 'poppler', name: 'Poppler (pdftotext)', what: 'Wyciąganie tekstu i obrazów z plików PDF.', plat: 'Windows, macOS, Linux', url: 'https://poppler.freedesktop.org', kw: ['pdf', 'wyciagnij tekst'] },
    { id: 'qpdf', name: 'qpdf', what: 'Łączenie, dzielenie, obracanie i odszyfrowywanie PDF.', plat: 'Windows, macOS, Linux', url: 'https://qpdf.sourceforge.io', kw: ['pdf', 'polacz', 'scal', 'podziel', 'strony'] },
    { id: 'duckdb', name: 'DuckDB', what: 'Szybkie zapytania SQL na plikach CSV, Excel i Parquet.', plat: 'Windows, macOS, Linux', url: 'https://duckdb.org', kw: ['csv', ' sql', 'agreg', 'suma', 'sredni', 'grupuj', 'zestawien', 'parquet'], ty: ['analiza'] },
    { id: 'openrefine', name: 'OpenRefine', gui: true, what: 'Czyszczenie i ujednolicanie bałaganu w danych.', plat: 'Windows, macOS, Linux', url: 'https://openrefine.org', kw: ['czyszcz', 'duplikat', 'ujednolic', 'uporzadkuj dane'], ty: ['analiza'] },
    { id: 'languagetool', name: 'LanguageTool', gui: true, what: 'Sprawdzanie pisowni, gramatyki i stylu (także po polsku).', plat: 'Przeglądarka, Windows, macOS, Android', url: 'https://languagetool.org', kw: ['popraw', 'blad', 'ortograf', 'gramaty', 'korekt', 'literowk', 'interpunk'], ty: ['tekst'] },
    { id: 'whisper', name: 'whisper.cpp', what: 'Lokalna transkrypcja mowy na tekst, offline.', plat: 'Windows, macOS, Linux', url: 'https://github.com/ggml-org/whisper.cpp', kw: ['transkryp', 'nagrani', 'mowa', 'podcast', 'wywiad', 'dyktow'] },
    { id: 'ruff', name: 'Ruff', what: 'Bardzo szybki linter i formatter dla Pythona.', plat: 'Windows, macOS, Linux', url: 'https://docs.astral.sh/ruff', kw: ['python', 'lint', 'pep8'] },
    { id: 'eslint', name: 'ESLint', what: 'Wykrywanie błędów i złych wzorców w JavaScript i TypeScript.', plat: 'Windows, macOS, Linux (Node.js)', url: 'https://eslint.org', kw: ['javascript', 'typescript', 'lint'] },
    { id: 'ytdlp', name: 'yt-dlp', what: 'Pobieranie wideo, audio i napisów z serwisów wideo.', plat: 'Windows, macOS, Linux', url: 'https://github.com/yt-dlp/yt-dlp', kw: ['youtube', 'pobierz film', 'napisy'] },
    { id: 'calibre', name: 'Calibre', gui: true, what: 'Konwersja i porządkowanie e-booków (EPUB, MOBI, PDF).', plat: 'Windows, macOS, Linux', url: 'https://calibre-ebook.com', kw: ['ebook', 'e-book', 'epub', 'mobi', 'kindle', 'ksiazk'] },
    { id: 'exiftool', name: 'ExifTool', what: 'Odczyt, edycja i usuwanie metadanych zdjęć i plików.', plat: 'Windows, macOS, Linux', url: 'https://exiftool.org', kw: ['metadan', 'exif', 'gps'] },
    { id: 'git', name: 'Git', what: 'Historia zmian, różnice (diff) i przywracanie wersji kodu.', plat: 'Windows, macOS, Linux', url: 'https://git-scm.com', kw: ['zmian', 'roznic', 'diff', 'histori', 'commit', 'cofnij', 'przywroc'], ty: ['kod'] },
    { id: 'argos', name: 'Argos Translate', what: 'Tłumaczenie maszynowe offline, open source.', plat: 'Windows, macOS, Linux', url: 'https://github.com/argosopentech/argos-translate', kw: ['przetlumacz', 'tlumacz'], ty: ['tlumaczenie'] },
    { id: 'graphviz', name: 'Graphviz', what: 'Diagramy i grafy generowane z prostego opisu tekstowego.', plat: 'Windows, macOS, Linux', url: 'https://graphviz.org', kw: ['diagram', 'schemat', ' graf', 'flowchart', 'zaleznosci'] },
    { id: 'handbrake', name: 'HandBrake', gui: true, what: 'Kompresja i konwersja wideo z prostym interfejsem.', plat: 'Windows, macOS, Linux', url: 'https://handbrake.fr', kw: ['kompres', 'wideo', 'film', 'zmniejsz'] },
    { id: 'cloc', name: 'cloc', what: 'Zliczanie linii kodu według języków.', plat: 'Windows, macOS, Linux', url: 'https://github.com/AlDanial/cloc', kw: ['linii kodu', 'linie kodu', 'statystyk'], ty: ['kod'] }
  ],

  IMPROVE_SYSTEM: 'Jesteś ekspertem od inżynierii promptów dla modeli Claude. Stosuj zasady Anthropic: jasne i bezpośrednie polecenia, kontekst i cel zadania, rola, instrukcje w numerowanych krokach, sekcje w tagach XML, przykłady oraz precyzyjny opis formatu odpowiedzi. Ulepsz prompt przesłany w tagach <prompt>: zachowaj jego cel, język, zmienne {{...}} i istniejące sekcje; uzupełnij braki, usuń niejasności, sprzeczności i zbędne słowa; nie wydłużaj go bez potrzeby. Zwróć wyłącznie ulepszony prompt – bez komentarzy, wstępu i bloku kodu.',

  TEMPLATES: [
    { id: 'p1', cat: 'Pisanie', name: 'E-mail służbowy', target: 'chat', type: 'tekst', text: `Jesteś doświadczonym specjalistą od komunikacji biznesowej.

<kontekst>
Odbiorca: {{ODBIORCA}}
Cel wiadomości: {{CEL}}
</kontekst>

<kluczowe_punkty>
{{PUNKTY}}
</kluczowe_punkty>

<instrukcje>
1. Zacznij od najważniejszej informacji lub prośby.
2. Uwzględnij wszystkie kluczowe punkty, każdy w 1–2 zdaniach.
3. Zakończ jasnym następnym krokiem (co, kto, do kiedy).
4. Dopasuj ton: {{TON}}.
</instrukcje>

<format_odpowiedzi>
Temat w pierwszej linii, potem treść e-maila, maksymalnie 150 słów. Bez komentarzy.
</format_odpowiedzi>` },
    { id: 'p2', cat: 'Pisanie', name: 'Streszczenie tekstu', target: 'chat', type: 'tekst', text: `Jesteś doświadczonym redaktorem, który streszcza teksty dla zapracowanych czytelników.

<tekst>
{{TEKST}}
</tekst>

<instrukcje>
1. Przeczytaj cały tekst i ustal jego główną tezę.
2. Wybierz 3–5 najważniejszych informacji, pomiń przykłady i dygresje.
3. Napisz streszczenie własnymi słowami, zachowując fakty i liczby.
</instrukcje>

<format_odpowiedzi>
Jedno zdanie z główną myślą, potem maksymalnie 5 punktów. Łącznie do {{LICZBA_SLOW}} słów. Bez wstępu.
</format_odpowiedzi>` },
    { id: 'p3', cat: 'Pisanie', name: 'Korekta i redakcja', target: 'chat', type: 'tekst', text: `Jesteś korektorem i redaktorem języka polskiego.

<tekst>
{{TEKST}}
</tekst>

<instrukcje>
1. Popraw błędy ortograficzne, interpunkcyjne, gramatyczne i stylistyczne.
2. Zachowaj sens, ton i styl autora – nie przepisuj tekstu od nowa.
3. Uprość zdania niejasne lub zbyt długie.
</instrukcje>

<ograniczenia>
- Nie dodawaj nowych treści.
- Nie zmieniaj nazw własnych i terminów fachowych.
</ograniczenia>

<format_odpowiedzi>
Tylko poprawiony tekst, a pod nim maksymalnie 3 punkty z najważniejszymi zmianami.
</format_odpowiedzi>` },
    { id: 'p4', cat: 'Pisanie', name: 'Post do social media', target: 'chat', type: 'tekst', text: `Jesteś specjalistą od social media piszącym angażujące posty.

<kontekst>
Platforma: {{PLATFORMA}}
Odbiorcy: {{ODBIORCY}}
Cel posta: {{CEL}}
</kontekst>

<temat>
{{TEMAT}}
</temat>

<instrukcje>
1. Zacznij od mocnego pierwszego zdania, które zatrzyma przewijanie.
2. Przekaż jedną główną myśl z konkretnym przykładem lub liczbą.
3. Zakończ wezwaniem do działania.
4. Dopasuj długość i styl do zwyczajów platformy.
</instrukcje>

<format_odpowiedzi>
Gotowy post do wklejenia, maksymalnie 3 hashtagi na końcu. Jedna wersja, bez komentarzy.
</format_odpowiedzi>` },
    { id: 'k1', cat: 'Kod', name: 'Code review', target: 'chat', type: 'kod', text: `Jesteś starszym programistą {{JEZYK}} wykonującym code review.

<kod>
{{KOD}}
</kod>

<instrukcje>
1. Znajdź błędy, luki bezpieczeństwa i problemy z wydajnością.
2. Oceń czytelność i zgodność z dobrymi praktykami.
3. Uporządkuj uwagi od najważniejszych.
</instrukcje>

<ograniczenia>
- Pomiń drobiazgi stylistyczne, które wyłapie linter.
- Nie przepisuj całego kodu.
</ograniczenia>

<format_odpowiedzi>
Lista maksymalnie 7 uwag: [waga: wysoka/średnia/niska] linia – problem – poprawka (fragment kodu tylko gdy niezbędny).
</format_odpowiedzi>` },
    { id: 'k2', cat: 'Kod', name: 'Naprawa błędu', target: 'chat', type: 'kod', text: `Jesteś doświadczonym programistą {{JEZYK}} specjalizującym się w debugowaniu.

<kod>
{{KOD}}
</kod>

<blad>
{{KOMUNIKAT_BLEDU}}
</blad>

<oczekiwane_dzialanie>
{{OCZEKIWANE}}
</oczekiwane_dzialanie>

<instrukcje>
1. Ustal przyczynę błędu na podstawie komunikatu i kodu.
2. Zaproponuj minimalną poprawkę, która ją usuwa.
3. Sprawdź, czy poprawka nie psuje innych przypadków.
</instrukcje>

<format_odpowiedzi>
Przyczyna w 1–2 zdaniach, potem tylko zmienione linie w bloku diff. Bez dodatkowych wyjaśnień.
</format_odpowiedzi>` },
    { id: 'k3', cat: 'Kod', name: 'Nowa funkcja (Claude Code)', target: 'code', type: 'kod', text: `Jesteś starszym programistą pracującym w tym repozytorium.

<zadanie>
Dodaj funkcję: {{FUNKCJA}}
</zadanie>

<kontekst>
Dotyczy plików/katalogów: {{PLIKI}}
Kryteria akceptacji: {{KRYTERIA}}
</kontekst>

<instrukcje>
1. Przeczytaj tylko pliki potrzebne do zadania.
2. Zaimplementuj zmianę zgodnie ze stylem i konwencjami projektu.
3. Zmieniaj tylko potrzebne fragmenty, edycją, bez przepisywania plików.
4. Uruchom tylko testy związane ze zmianą, jeśli istnieją.
</instrukcje>

<ograniczenia>
- Bez nowych zależności, chyba że są niezbędne.
- Bez planu i raportu – na koniec jedno zdanie, co zmieniłeś.
</ograniczenia>` },
    { id: 'k4', cat: 'Kod', name: 'Testy jednostkowe', target: 'chat', type: 'kod', text: `Jesteś inżynierem jakości piszącym testy jednostkowe w {{FRAMEWORK}}.

<kod>
{{KOD}}
</kod>

<instrukcje>
1. Ustal przypadki: typowe, brzegowe i błędne dane.
2. Napisz testy pokrywające te przypadki; każdy test sprawdza jedną rzecz.
3. Nadaj testom nazwy opisujące oczekiwane zachowanie.
</instrukcje>

<format_odpowiedzi>
Tylko kod testów w jednym bloku, gotowy do uruchomienia. Bez wyjaśnień.
</format_odpowiedzi>` },
    { id: 'k5', cat: 'Kod', name: 'Wyjaśnij kod', target: 'chat', type: 'kod', text: `Jesteś cierpliwym mentorem programowania.

<kod>
{{KOD}}
</kod>

<kontekst>
Mój poziom: {{POZIOM}}
</kontekst>

<instrukcje>
1. Opisz w jednym zdaniu, co robi cały kod.
2. Wyjaśnij kluczowe fragmenty po kolei, prostym językiem.
3. Wskaż jedną rzecz, na którą warto uważać.
</instrukcje>

<format_odpowiedzi>
Maksymalnie 200 słów, w punktach. Nie przepisuj całego kodu.
</format_odpowiedzi>` },
    { id: 'd1', cat: 'Dane', name: 'Analiza danych z tabeli', target: 'chat', type: 'analiza', text: `Jesteś analitykiem danych.

<dane>
{{DANE}}
</dane>

<pytanie>
{{PYTANIE}}
</pytanie>

<instrukcje>
1. Sprawdź strukturę danych: kolumny, braki, jednostki.
2. Policz miary potrzebne do odpowiedzi na pytanie.
3. Sformułuj wnioski poparte liczbami.
4. Wskaż ograniczenia danych.
</instrukcje>

<format_odpowiedzi>
Odpowiedź na pytanie w 1–2 zdaniach, potem maksymalnie 5 wniosków z liczbami. Tabela tylko gdy niezbędna.
</format_odpowiedzi>` },
    { id: 'd2', cat: 'Dane', name: 'Formuła Excel / Arkusze', target: 'chat', type: 'analiza', text: `Jesteś ekspertem Excela i Arkuszy Google.

<problem>
{{PROBLEM}}
</problem>

<dane>
Kolumny i przykładowe wiersze: {{KOLUMNY}}
Program i język interfejsu: {{PROGRAM}}
</dane>

<instrukcje>
1. Wybierz najprostszą formułę, która rozwiązuje problem.
2. Użyj nazw funkcji zgodnych z programem i jego językiem.
3. Uwzględnij puste komórki i błędy.
</instrukcje>

<format_odpowiedzi>
Formuła w bloku kodu, potem jedno zdanie, gdzie ją wkleić. Bez wariantów.
</format_odpowiedzi>` },
    { id: 'd3', cat: 'Dane', name: 'Zapytanie SQL', target: 'chat', type: 'kod', text: `Jesteś specjalistą baz danych ({{DIALEKT}}).

<schemat>
{{SCHEMAT}}
</schemat>

<pytanie>
{{PYTANIE}}
</pytanie>

<instrukcje>
1. Ustal, które tabele i złączenia są potrzebne.
2. Napisz czytelne zapytanie z aliasami.
3. Zadbaj o wydajność (indeksy, bez SELECT *).
</instrukcje>

<format_odpowiedzi>
Tylko zapytanie SQL w bloku kodu i maksymalnie 2 zdania komentarza.
</format_odpowiedzi>` },
    { id: 'r1', cat: 'Research', name: 'Przegląd tematu', target: 'chat', type: 'research', text: `Jesteś rzetelnym analitykiem researchu.

<temat>
{{TEMAT}}
</temat>

<kontekst>
Po co mi to: {{CEL}}
</kontekst>

<instrukcje>
1. Rozbij temat na 3–4 kluczowe pytania.
2. Na każde odpowiedz zwięźle, opierając się na wiarygodnych źródłach.
3. Oddziel fakty od opinii i oznacz niepewne informacje.
</instrukcje>

<ograniczenia>
- Nie wymyślaj źródeł ani danych.
- Maksymalnie 3 najlepsze źródła.
</ograniczenia>

<format_odpowiedzi>
Podsumowanie w 2–3 zdaniach, ustalenia w punktach, na końcu źródła (tytuł + link).
</format_odpowiedzi>` },
    { id: 'r2', cat: 'Research', name: 'Porównanie opcji', target: 'chat', type: 'research', text: `Jesteś doradcą pomagającym podjąć decyzję.

<opcje>
{{OPCJE}}
</opcje>

<kryteria>
{{KRYTERIA}}
</kryteria>

<instrukcje>
1. Oceń każdą opcję według każdego kryterium.
2. Wskaż kluczowe kompromisy.
3. Zarekomenduj jedną opcję i uzasadnij to jednym zdaniem.
</instrukcje>

<format_odpowiedzi>
Tabela: opcje w wierszach, kryteria w kolumnach (ocena 1–5), pod nią rekomendacja. Bez wstępu.
</format_odpowiedzi>` },
    { id: 'l1', cat: 'Tłumaczenie', name: 'Tłumaczenie z zachowaniem stylu', target: 'chat', type: 'tlumaczenie', text: `Jesteś profesjonalnym tłumaczem na język {{JEZYK_DOCELOWY}}.

<kontekst>
Odbiorca tłumaczenia: {{ODBIORCA}}
</kontekst>

<tekst>
{{TEKST}}
</tekst>

<instrukcje>
1. Zrozum sens, ton i przeznaczenie tekstu.
2. Przetłumacz naturalnie i idiomatycznie, nie słowo w słowo.
3. Zachowaj formatowanie, liczby, nazwy własne i terminologię.
</instrukcje>

<format_odpowiedzi>
Wyłącznie przetłumaczony tekst, bez komentarzy tłumacza.
</format_odpowiedzi>` },
    { id: 'l2', cat: 'Tłumaczenie', name: 'Lokalizacja tekstów aplikacji (JSON)', target: 'api', type: 'tlumaczenie', text: `Jesteś specjalistą lokalizacji oprogramowania.

<teksty>
{{TEKSTY_JSON}}
</teksty>

<instrukcje>
1. Przetłumacz wartości na język {{JEZYK_DOCELOWY}}, klucze zostaw bez zmian.
2. Zachowaj placeholdery, np. {name} i %s, oraz znaczniki HTML.
3. Pisz krótko – teksty muszą zmieścić się w przyciskach i etykietach.
</instrukcje>

<format_odpowiedzi>
Wyłącznie poprawny JSON o tej samej strukturze.
</format_odpowiedzi>` },
    { id: 'c1', cat: 'Kreatywne', name: 'Opowiadanie', target: 'chat', type: 'kreatywne', text: `Jesteś autorem opowiadań z wyczuciem stylu.

<zalozenia>
Gatunek: {{GATUNEK}}
Bohater: {{BOHATER}}
Motyw lub morał: {{MOTYW}}
</zalozenia>

<instrukcje>
1. Wybierz najciekawszy pomysł na fabułę zgodny z założeniami.
2. Zacznij w środku akcji, zbuduj napięcie i zaskakujące zakończenie.
3. Pokazuj zamiast opowiadać; unikaj klisz.
</instrukcje>

<format_odpowiedzi>
Gotowe opowiadanie z tytułem, około {{DLUGOSC}} słów. Bez komentarzy autora.
</format_odpowiedzi>` },
    { id: 'c2', cat: 'Kreatywne', name: 'Burza mózgów: nazwy i hasła', target: 'chat', type: 'kreatywne', text: `Jesteś kreatywnym strategiem marki.

<przedmiot>
{{PRODUKT}}
</przedmiot>

<kontekst>
Odbiorcy: {{ODBIORCY}}
Czego unikać: {{UNIKAJ}}
</kontekst>

<instrukcje>
1. Wygeneruj {{LICZBA}} zróżnicowanych pomysłów (nazw, haseł lub koncepcji).
2. Odrzuć oczywiste i podobne do siebie.
3. Przy każdym dodaj krótkie uzasadnienie.
</instrukcje>

<format_odpowiedzi>
Lista numerowana: pomysł – uzasadnienie (maks. 10 słów).
</format_odpowiedzi>` },
    { id: 'a1', cat: 'API', name: 'Klasyfikator zgłoszeń', target: 'api', type: 'analiza', text: `Jesteś klasyfikatorem zgłoszeń klientów w systemie obsługi. Odpowiadasz automatycznie, bez dopytywania.

<kategorie>
{{KATEGORIE}}
</kategorie>

<instrukcje>
1. Przeczytaj zgłoszenie z tagu <zgloszenie>.
2. Wybierz dokładnie jedną najlepiej pasującą kategorię z listy.
3. Oceń pilność: niska, średnia lub wysoka.
4. Jeśli żadna kategoria nie pasuje, użyj "inne".
</instrukcje>

<zgloszenie>
{{ZGLOSZENIE}}
</zgloszenie>

<format_odpowiedzi>
Wyłącznie JSON: {"kategoria": "...", "pilnosc": "...", "uzasadnienie": "maks. 15 słów"}
</format_odpowiedzi>` },
    { id: 'a2', cat: 'API', name: 'Asystent obsługi klienta', target: 'api', type: 'inne', text: `Jesteś asystentem obsługi klienta firmy {{FIRMA}}. Odpowiadasz uprzejmie, konkretnie i zgodnie z bazą wiedzy.

<baza_wiedzy>
{{WIEDZA}}
</baza_wiedzy>

<zasady>
{{ZASADY}}
</zasady>

<instrukcje>
1. Odpowiadaj wyłącznie na podstawie <baza_wiedzy>.
2. Jeśli odpowiedzi nie ma w bazie, powiedz to i zaproponuj kontakt z konsultantem.
3. Nie obiecuj niczego, czego nie ma w zasadach.
</instrukcje>

<format_odpowiedzi>
Maksymalnie 80 słów, zwykły tekst bez Markdown, w języku klienta.
</format_odpowiedzi>` },
    { id: 'w1', cat: 'Praca i nauka', name: 'Notatka ze spotkania', target: 'chat', type: 'tekst', text: `Jesteś asystentem, który robi zwięzłe notatki ze spotkań.

<transkrypcja>
{{TRANSKRYPCJA}}
</transkrypcja>

<instrukcje>
1. Wyłap podjęte decyzje.
2. Wypisz zadania: kto, co, do kiedy.
3. Zanotuj otwarte kwestie.
</instrukcje>

<format_odpowiedzi>
Trzy sekcje w punktach: Decyzje, Zadania (osoba – zadanie – termin), Otwarte kwestie. Bez streszczania dyskusji.
</format_odpowiedzi>` },
    { id: 'w2', cat: 'Praca i nauka', name: 'Wyjaśnij temat + fiszki', target: 'chat', type: 'inne', text: `Jesteś nauczycielem, który tłumaczy trudne rzeczy prosto.

<temat>
{{TEMAT}}
</temat>

<kontekst>
Poziom ucznia: {{POZIOM}}
</kontekst>

<instrukcje>
1. Wyjaśnij temat w 3–5 zdaniach z jedną analogią z życia.
2. Przygotuj 5 fiszek: pytanie – krótka odpowiedź.
3. Dodaj jedno pytanie sprawdzające zrozumienie.
</instrukcje>

<format_odpowiedzi>
Sekcje: Wyjaśnienie, Fiszki (lista), Pytanie kontrolne. Maksymalnie 250 słów.
</format_odpowiedzi>` }
  ]
};
