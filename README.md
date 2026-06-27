# Shaxsiy Raqamli Markaz (Personal Digital Hub)

Shaxsiy raqamli markaz — saytlar, AI vositalar va eslatmalarni bitta joyda boshqarish uchun to'liq funksional veb-ilova.

**Interfeys tili:** 100% O'zbek

## Texnologiyalar

| Qism | Texnologiya |
|------|-------------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Shadcn UI |
| Backend | Python, FastAPI |
| Ma'lumotlar bazasi | PostgreSQL |
| ORM | SQLAlchemy |
| Autentifikatsiya | JWT |

## Imkoniyatlar

- **Bosh sahifa** — statistika, tez amallar, yaqinda ochilgan va sevimli saytlar
- **Saytlar ombori** — qo'shish, tahrirlash, o'chirish, qidirish, filtrlash, sevimlilar
- **AI katalogi** — AI vositalar katalogi (Chat, Tasvir, Video, Dasturlash va boshqalar)
- **Eslatmalar** — yaratish, tahrirlash, qadash, qidirish
- **Kategoriyalar** — maxsus kategoriyalar yaratish
- **Global qidiruv** — saytlar, AI vositalar va eslatmalar bo'ylab qidiruv
- **Admin panel** — foydalanuvchilar, saytlar, AI vositalar, sozlamalar boshqaruvi
- **PWA** — mobil qurilmalarda o'rnatish imkoniyati

## Loyiha tuzilmasi

```
personal-digital-hub/
├── backend/
│   ├── app/
│   │   ├── api/routes/     # API marshrutlari
│   │   ├── core/           # Konfiguratsiya, xavfsizlik
│   │   ├── database/       # SQLAlchemy sessiya
│   │   ├── models/         # Ma'lumotlar bazasi modellari
│   │   ├── schemas/        # Pydantic sxemalar
│   │   ├── main.py         # FastAPI ilovasi
│   │   └── seed.py         # Boshlang'ich ma'lumotlar
│   ├── alembic/            # Migratsiyalar
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── app/            # Next.js sahifalar
│       ├── components/     # UI komponentlar
│       ├── hooks/          # React hooklar
│       └── lib/            # API, auth, utils
├── docker-compose.yml
└── README.md
```

## Tez boshlash (Docker)

```bash
# Repozitoriyani klonlang
cd personal-digital-hub

# Muhit o'zgaruvchilarini sozlang
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Docker orqali ishga tushiring
docker compose up -d

# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API hujjatlari: http://localhost:8000/api/docs
```

## Qo'lda o'rnatish

### 1. PostgreSQL

```bash
docker compose up -d db
```

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# Migratsiya (ixtiyoriy — ilova avtomatik jadvallar yaratadi)
alembic upgrade head

# Ishga tushirish
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## Standart admin hisob

| Maydon | Qiymat |
|--------|--------|
| Email | admin@pdh.uz |
| Parol | Admin123! |

## API Endpointlar

| Endpoint | Tavsif |
|----------|--------|
| `POST /api/v1/auth/register` | Ro'yxatdan o'tish |
| `POST /api/v1/auth/login` | Kirish |
| `GET /api/v1/auth/me` | Joriy foydalanuvchi |
| `GET/POST /api/v1/websites` | Saytlar CRUD |
| `GET/POST /api/v1/notes` | Eslatmalar CRUD |
| `GET /api/v1/ai-tools` | AI vositalar ro'yxati |
| `GET/POST /api/v1/categories` | Kategoriyalar |
| `GET /api/v1/search?q=` | Global qidiruv |
| `GET /api/v1/dashboard/stats` | Bosh sahifa statistikasi |
| `GET /api/v1/admin/*` | Admin panel (faqat admin) |

## Ma'lumotlar bazasi jadvallari

- `users` — Foydalanuvchilar
- `categories` — Kategoriyalar
- `websites` — Saytlar
- `ai_tools` — AI vositalar
- `notes` — Eslatmalar
- `favorites` — Sevimlilar
- `settings` — Tizim sozlamalari

## Muhit o'zgaruvchilari

### Backend (.env)

```
DATABASE_URL=postgresql://pdh_user:pdh_password@localhost:5432/personal_digital_hub
SECRET_KEY=your-secret-key
CORS_ORIGINS=http://localhost:3000
ADMIN_EMAIL=admin@pdh.uz
ADMIN_PASSWORD=Admin123!
```

### Frontend (.env.local)

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Production

Production uchun:

1. `SECRET_KEY` ni kuchli tasodifiy qiymat bilan almashtiring
2. Admin parolini o'zgartiring
3. HTTPS sozlang
4. `docker compose` yoki alohida serverlarda deploy qiling

## Litsenziya

MIT
# personal-digital-hub
