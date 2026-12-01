# Katalog Gier

Aplikacja webowa umożliwiająca przeglądanie i katalogowanie gier planszowych. Projekt łączy katalog gier z funkcjami społecznościowymi, takimi jak oceny, komentarze itd.
Aplikacja posiada również system kont użytkowników oraz panel administracyjny pozwalający zarządzać zawartością serwisu.

## Funkcjonalności

### Użytkownicy i autoryzacja
- Rejestracja i logowanie użytkowników.
- Uwierzytelnianie za pomocą JWT.
- Odświeżanie tokenów dostępu.
- Zarządzanie aktywnością użytkownika.
- Kontrola dostępu do poszczególnych funkcji aplikacji.

### Katalog gier
- Przeglądanie dostępnych gier planszowych.
- Wyszukiwanie gier.
- Filtrowanie według kategorii i liczby graczy.
- Wyświetlanie szczegółowych informacji o grach.
- Dodawanie i edytowanie gier przez administratora.
- Przesyłanie zdjęć gier.

### Funkcje społecznościowe
- Dodawanie komentarzy i ocen do gier.
- Polubienia komentarzy.
- Tworzenie dyskusji dotyczących poszczególnych gier.
- Odpowiadanie na wpisy w dyskusjach.
- Dodawanie gier do ulubionych.
- Zgłaszanie nieodpowiednich treści.

### Panel administratora
- Przegląd statystyk serwisu.
- Zarządzanie użytkownikami.
- Blokowanie i usuwanie kont.
- Zarządzanie katalogiem gier.
- Moderowanie komentarzy i dyskusji.
- Rozpatrywanie propozycji nowych gier.
- Zarządzanie wiadomościami przesłanymi przez formularz kontaktowy.

### Propozycje gier
- Możliwość zgłaszania nowych gier przez użytkowników.
- Przesyłanie zdjęć i opisów.
- Akceptowanie lub odrzucanie propozycji przez administratora.
- Automatyczne dodawanie zaakceptowanych propozycji do katalogu.

## Technologie

**Frontend**
- React 19
- JavaScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API
- SQLite
- JWT (JSON Web Token)
- bcryptjs
- Multer

## Komunikacja z API
Frontend komunikuje się z backendem za pomocą REST API.
Przykładowe grupy endpointów:

 `/api/auth` - Rejestracja, logowanie i autoryzacja 
 `/api/games/` - Katalog gier 
 `/api/comments` - Komentarze i oceny 
 `/api/discussions/` - Dyskusje i odpowiedzi 
 `/api/tags` - Tagi gier 
 `/api/favorites` - Ulubione gry 
 `/api/proposals/` - Propozycje nowych gier 
 `/api/admin/` - Funkcje administracyjne 
 `/api/contact` - Formularz kontaktowy 

## Bezpieczeństwo

Aplikacja wykorzystuje:
- Haszowanie haseł za pomocą bcryptjs.
- Tokeny JWT do uwierzytelniania.
- Middleware do kontroli uprawnień użytkowników.
- Rozdzielenie uprawnień zwykłego użytkownika i administratora.

Przed wdrożeniem produkcyjnym należy skonfigurować sekrety JWT poprzez zmienne środowiskowe oraz odpowiednio zabezpieczyć dane dostępowe.

## Autor
**Jakub Golonka**

GitHub: [@jgol22](https://github.com/jgol22)

Projekt rozwijany w celu praktycznego wykorzystania technologii webowych, tworzenia aplikacji frontendowych i backendowych oraz pracy z bazami danych i REST API.
