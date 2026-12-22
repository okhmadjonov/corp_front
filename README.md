# corp_front

D&S sayti: kiyim lekalolari (andozalari) katalogi — jins / yosh / fasl / kiyim turi filtrlari, qidiruv,
lekalo sahifasi, sevimlilar, savatcha → buyurtma, tekin lekalolar, profil (xaridlar va yuklab olish), 4 til.

API: [corp_dotnet_backend](https://github.com/okhmadjonov/corp_dotnet_backend) (`DS`, port 8001).

## Ishga tushirish

```bash
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:8001
npm run dev               # http://localhost:8000
```

> Saytni **`http://localhost:8000`** orqali oching (127.0.0.1 emas) va `VITE_API_URL` ham
> `localhost` bo'lsin. Sessiya httpOnly cookie'da, brauzer uni faqat bir xil host'ga yuboradi.
> Backend `Cors:Origins` ro'yxatida `http://localhost:8000` bo'lishi kerak.

## Ish rejimlari

Sahifa ochilganda `src/api/boot.ts` backendning `/health` manzilini tekshiradi (2.5 s):

| Rejim | Qachon | Nima bo'ladi |
|---|---|---|
| **live** | backend javob berdi | katalog, kirish, savatcha, sevimlilar, buyurtmalar, xaridlar va fayl yuklab olish — backenddan |
| **demo** | backend topilmadi, katalogni yuklab bo'lmadi yoki `VITE_DEMO=true` | soxta katalog (`src/mock/data.ts`), **istalgan raqam va parol** bilan kirish, hamma narsa `localStorage`'da; tepada "Demo rejim" yozuvi va "Qayta ulanish" tugmasi |

- **Live katalog**: genders / seasons / clothing-types / products 4 tilda yuklanib, `mock/data.ts` massivlari
  joyida almashtiriladi (`src/api/catalog.ts`) — filtr, qidiruv, saralash ikkala rejimda bir xil kod.
  Lekalo sahifasi tavsif, barcha rasmlar va fayllarni alohida so'raydi (`GET /products/{slug}`,
  ko'rishlar soni brauzer sessiyasida bir marta oshadi, keyin `?view=false`).
- **Auth**: access token faqat xotirada (`src/api/http.ts`), refresh token — httpOnly cookie (`X-App: site`).
  Sahifa yangilanganda sessiya cookie orqali tiklanadi; 401 kelsa bir marta refresh qilib qayta so'raladi.
- **Mehmon** savatchasi va sevimlilari brauzerda turadi, kirgandan keyin serverga ko'chiriladi.
- **To'lov** (Payme/Click) hali yo'q: buyurtma `Pending` bo'lib qoladi, admin panelda "to'landi" qilinadi.
  Demo rejimda profilda "Demo: to'landi deb belgilash" tugmasi bor.

Tuzilish: `src/api/` (rejim, http, katalog), `src/store/` (`ShopProvider` → `DemoShopProvider` | `LiveShopProvider`).

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Tip tekshiruvi + production build |
| `npm run lint` | ESLint |

## Stack
Vite · React · TypeScript · React Router · React Query · axios · SCSS Modules (UI kutubxonasi yo'q).
`@` = `src`. Filtrlar URL'da saqlanadi (`?gender=female&season=winter&type=dress&page=2`).
