# Gifter — roadmap

Zakres produktu to frontendowy prototyp z mock API. Logowanie, prywatność i uprawnienia po stronie klienta służą wyłącznie demonstracji; docelowy backend Vert.x musi je egzekwować.

## Zrobione

- [x] Aplikacja Vue 3 z Vue Routerem, widokiem mobilnym i wspólnym stylem w Tailwindzie.
- [x] Interfejs po polsku i po angielsku.
- [x] Logowanie na jedno konto testowe; odpowiedź `401` kończy sesję.
- [x] Rejestracja i weryfikacja e-maila (mock): ponowne wysłanie linku, logowanie zablokowane przed weryfikacją.
- [x] Reset hasła (mock) i edycja profilu: imię i nazwisko, kolor, opis.
- [x] Zmiana hasła i usuwanie konta (mock), z potwierdzeniem hasłem.
- [x] Dashboard z listą znajomych i licznikami życzeń oraz rezerwacji.
- [x] Znajomi: wysyłanie i anulowanie zaproszeń oraz akceptowanie i odrzucanie próśb, usuwanie znajomych.
- [x] Własna lista życzeń i listy znajomych. Własny widok nie pokazuje statusu rezerwacji.
- [x] Dodawanie, edycja i usuwanie życzeń oraz tajnych sugestii.
- [x] Rezerwowanie (także z informacją o prezencie grupowym), walidacja daty do sześciu miesięcy naprzód, zmiana daty, anulowanie i potwierdzanie przekazania.
- [x] Status oczekującego potwierdzenia po planowanej dacie i wygaśnięcie po trzech dniach (status i dostępne akcje zwraca API).
- [x] Historia prezentów otrzymanych i przekazanych.
- [x] Liczba otrzymanych i przekazanych prezentów na liście znajomego.
- [x] Potwierdzenia przed usunięciem życzenia i anulowaniem rezerwacji.
- [x] Wskaźnik trwającego zapisu na przycisku, który go uruchomił.
- [x] Kontrast kolorów, link „Przejdź do treści”, fokus po zmianie strony, tytuły stron i błędy przypisane do pól.
- [x] Komunikaty powodzenia i błędu, stany ładowania oraz ponawianie nieudanego pobrania.
- [x] Natywne dialogi modalne z powrotem fokusu i komunikatami widocznymi nad dialogiem.

## Do zrobienia

### Dostępność i wygoda użycia

- [ ] Zachować fokus, gdy po usunięciu pozycji znika przycisk, który otworzył dialog (po podłączeniu backendu).

### Architektura i utrzymanie

- [ ] Testy przepływów end-to-end (po podłączeniu backendu).

## Poza zakresem MVP

- Powiadomienia e-mail, push ani centrum powiadomień.
- Przełączanie kont demonstracyjnych i wyszukiwanie użytkowników.
- Prawdziwe uwierzytelnianie, trwała baza danych i backend. Integrację z Vert.x należy dodać osobno.
