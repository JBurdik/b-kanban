# Česká lokalizace s přepínačem CZ/EN

**Cíl:** celé UI jde přepnout mezi češtinou a angličtinou.
**Mimo rozsah:** chybové hlášky ze serveru, MCP nástroje, uživatelská data (názvy nástěnek, sloupců, štítků), další jazyky.

## Přístupy
1. **Vlastní slovník (vybráno):** bez závislosti, TypeScript hlídá chybějící klíče; množná čísla řešíme sami.
2. react-i18next: hotové plurály, ale závislost navíc a typování klíčů se musí nastavit.
3. Paraglide: typované a malé, ale nový krok v buildu.

## Návrh
- `src/i18n/en.ts` je zdroj klíčů, `src/i18n/cs.ts` má typ odvozený z `en`, takže chybějící klíč shodí `pnpm build`.
- `LanguageProvider` + `useT()` vedle `ThemeProvider` v `src/main.tsx`. Kód mimo React dostane jazyk parametrem.
- Volba v `localStorage`; bez ní `cs`, pokud `navigator.language` začíná `cs`, jinak `en`. Nastavuje `<html lang>`.
- Přepínač v profilu vedle volby vzhledu. Nepřihlášené obrazovky se řídí prohlížečem.
- Množná čísla přes `Intl.PluralRules` (česky 1 karta / 2 karty / 5 karet).
- Datumy: všechna volání `toLocale*` dostanou zvolený jazyk, včetně natvrdo zapsaného `en-US`.
- Notifikace: server ukládá anglický text do `message`. Frontend ho nebude zobrazovat a složí větu z `type`, autora a názvu karty. Backend se nemění; platí i pro staré záznamy.

## Ověření
`pnpm build`, hledání zbylých anglických textů v `src`, průchod hlavních obrazovek v obou jazycích.
