# SmartHospital

## Stack

- **Backend**: .NET 10 ASP.NET Core Web API, MySQL via XAMPP (`MySql.EntityFrameworkCore` — Oracle's official provider, **not** Pomelo)
- **Frontend**: React 19 + Vite 6 + Tailwind CSS 3
- **Auth**: JWT bearer tokens, BCrypt.Net-Next 4.0.3 for password hashing
- **Real-time**: SignalR (queue, appointments, notifications)
- **Logging**: Serilog (console + rolling file in `Logs/`)
- **State**: Zustand 5 (frontend)
- **Charts**: Recharts, **Animations**: Framer Motion, **Icons**: Lucide React, **Calendar**: FullCalendar, **Toasts**: react-hot-toast
- **Offline**: PWA with service worker (`registerSW.js`)

## Quick start

### Backend
```powershell
# Prerequisites: XAMPP MySQL running (root, no password, port 3306), DB SmartHospitalDB created
dotnet restore
dotnet run  # http://localhost:5036 — auto-creates DB via EnsureCreatedAsync() + seeds if roles missing
# OpenAPI: http://localhost:5036/openapi/v1.json (dev only)

# Alternatively, manage migrations manually:
dotnet ef migrations add InitialCreate
dotnet ef database update
```

### Frontend
```powershell
cd frontend
npm install
npm run dev  # http://localhost:5173 (proxies /api + /hubs -> :5036)
npm run build  # production build
```

### Reset DB
```powershell
.\fix-db.ps1  # drops + recreates SmartHospitalDB, then run backend to reseed
```

### Demo credentials
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@123` |
| Doctor | `sarah.chen` | `Doctor@123` |
| Reception | `reception` | `Rec@123` |

## Architecture

### Backend (SmartHospitalAPI.csproj)

| Path | Role |
|---|---|
| `Data/` | `AppDbContext.cs` (fluent config, all FK `Restrict` except Notification→User=Cascade, MedicalRecord→Appointment=SetNull), `DbSeeder.cs` (guarded — skips if roles exist) |
| `Models/` | 20 entities: User, Patient, Doctor, Department, Appointment, QueueEntry, Role, MedicalRecord, Notification, ActivityLog, RefreshToken, EMR, Prescription, Invoice, Bed, EmergencyCase, HospitalSetting, EmailTemplate, UserSession, Permission |
| `Repositories/` | Generic `IRepository<T>` + `Repository<T>`, plus 10 specific repos |
| `Services/` | 20 services: Auth, Patient, Doctor, Appointment, Department, Queue, Dashboard, ActivityLog, MedicalRecord, Notification, EMR, Prescription, Invoice, Bed, Emergency, Settings, Email, Permission, Session, Analytics |
| `Controllers/` | 19 controllers — 18 `[Authorize]` + `PublicController` (no auth) |
| `Hubs/` | 3 SignalR hubs — QueueHub (`/hubs/queue`, no auth), AppointmentHub (`/hubs/appointments`, no auth), NotificationHub (`/hubs/notifications`, JWT via `access_token` query param) |
| `Middleware/` | ExceptionMiddleware: UnauthorizedAccessException→401, KeyNotFoundException→404, ArgumentException→400, else→500 |

- Startup auto-creates DB with `EnsureCreatedAsync()` + seed (checks if roles table has rows)
- Rate limiter: 100 requests/min fixed window on `Api` policy
- CORS: allows `localhost:5173/5174/3000` with credentials
- Docker: `Dockerfile` targets `mcr.microsoft.com/dotnet/aspnet:10.0`, exposes 5036, sets `ASPNETCORE_URLS=http://+:5036`
- API testing: `SmartHospitalAPI.http` in repo root

### Frontend (`frontend/`)

| Path | Role |
|---|---|
| `src/layouts/` | `PublicLayout` (navbar+footer), `MainLayout` (sidebar+header), `AuthLayout` |
| `src/components/public/` | `PublicNavbar`, `Footer` |
| `src/components/ui/` | Button (pill 60px), Input, Card, Badge, Modal, Skeleton, SearchBar, Pagination, Avatar, ThemeToggle, StatusBadge, SafeImage |
| `src/components/` | Sidebar, Header, StatCard, DataTable, ProtectedRoute, LoadingScreen, ActivityTimeline, QuickActions, NotificationDropdown, GlobalSearch |
| `src/pages/public/` | Home, About, Doctors (showcase), Services, Achievements, Contact, AppointmentBooking |
| `src/pages/` | Login (split layout), Dashboard, Patients, Doctors, Appointments, Queue, Departments, ActivityLogs, EMR, Prescriptions, Invoices, Beds, Emergency, Settings, Calendar, MyPatients, MedicalNotes, ReceptionQueue |
| `src/store/` | `useAuthStore`, `useThemeStore`, `useNotificationStore` (Zustand) |
| `src/services/` | Axios wrappers per entity; `api.js` adds Bearer token + redirect on 401 |
| `src/hooks/useSignalR.js` | `useQueueHub`, `useAppointmentHub`, `useNotificationHub` (JWT via `accessTokenFactory`) |
| `src/utils/export.js` | Excel export via `xlsx` library |
| `src/registerSW.js` | Service worker registration for PWA |

### Design System (Vodafone-inspired)
- **Primary**: `#e60000` — CTAs, active indicators, icons
- **Ink**: `#25282b` — headings, nav/footer backgrounds
- **Canvas**: `#ffffff` — cards, page backgrounds
- **Canvas-soft**: `#f2f2f2` — page bg, badge backgrounds
- **Body**: `#7e7e7e` — secondary text
- **Mute**: `#bebebe` — borders, placeholders
- **Buttons**: always `rounded-[60px]` pill; red fill primary, outline variants
- **Cards**: `rounded-[6px]`, 1px `#e5e5e5` border, no shadows
- **Typography**: Inter font family via Google Fonts; display-hero at 144px/800 weight, uppercase headlines
- **Theme**: light mode only — no dark mode in dashboard
- **Sidebar**: white, ink text, red active highlight, `#f2f2f2` hover
- **Login**: split layout — ink band with Unsplash medical image (left), white form card (right)
- **Full design tokens**: see `frontend/DESIGN.md` and `tailwind.config.js` (custom colors, font sizes, border radii, animations)

## Key API endpoints

| Method | Path | Auth |
|---|---|---|
| POST | `/api/auth/login` | Public |
| GET | `/api/dashboard/stats` | Admin/Doctor/Reception |
| CRUD | `/api/patients` | Admin/Doctor/Reception |
| CRUD | `/api/doctors` | Create/Update/Delete: Admin only |
| CRUD | `/api/appointments` | Admin/Doctor/Reception (SignalR broadcast) |
| GET/POST | `/api/queue` | Admin/Doctor/Reception (SignalR broadcast) |
| PUT | `/api/queue/{id}/status` | Admin/Doctor/Reception (SignalR broadcast) |
| GET/POST | `/api/departments` | Create: Admin only |
| GET | `/api/activitylogs` | Admin only |
| POST/PUT | `/api/auth/profile` | Any authenticated |
| POST | `/api/auth/change-password` | Any authenticated |
| POST | `/api/auth/profile/image` | Any authenticated (multipart) |
| GET | `/api/public/*` | Public (doctors, departments, appointments, contact) |

## Known constraints / gotchas

- **No test project** — add one before production
- **MySQL via XAMPP** must be running before backend starts; connection string in `appsettings.json` uses root/no-password
- **`MySql.EntityFrameworkCore`** (Oracle) is the provider — not Pomelo. Important for migrations and provider-specific quirks
- **All FK relationships use `DeleteBehavior.Restrict`** except Notification→User (Cascade) and MedicalRecord→Appointment (SetNull) — configured in `AppDbContext.cs`
- JWT passes to SignalR hubs via `access_token` query param (configured in `Program.cs:55-58`)
- Frontend `/api` and `/hubs` proxied to `localhost:5036` in `vite.config.js`; `.env` has `VITE_API_URL` / `VITE_HUB_URL` as fallback
- .editorconfig: 2-space indent for most files, 4-space for `*.cs`
- `Microsoft.EntityFrameworkCore.Design` NuGet package required for `dotnet ef` commands
- Role-based dashboards share `MainLayout` — fine-grained role checks via `ProtectedRoute` / `[Authorize(Roles)]`
