# BugPilot AI

> **Ship faster. Break less.**

AI-powered autonomous website testing SaaS platform that helps developers, QA engineers, startups, and software agencies automatically test websites, discover bugs, and generate actionable QA reports.

## 🚀 Features

- **Autonomous Testing**: AI agents explore your website like real users
- **Multi-Browser Support**: Chrome, Firefox, Safari, Edge
- **Responsive Testing**: Mobile, tablet, desktop, ultra-wide viewports
- **Accessibility Testing**: WCAG 2.1 AA compliance automation
- **Visual Regression**: Pixel-perfect comparison across browsers
- **Performance Monitoring**: Core Web Vitals tracking
- **AI Bug Analysis**: Root cause detection with suggested fixes
- **Scheduled Testing**: Cron-based automated test runs
- **Integrations**: GitHub, GitLab, Slack, Jira, Linear, Custom Webhooks
- **Detailed Reports**: Executive summaries, technical reports, PDF export

## 🏗️ Architecture

```
BugPilot AI/
├── frontend/           # Next.js 14 + TypeScript + Tailwind CSS
├── backend/            # FastAPI + Python (Step 2)
├── supabase/           # Database migrations & config (Step 2)
├── infrastructure/     # Terraform, Docker, Kubernetes (Step 2)
├── docs/               # Documentation
└── .github/workflows/  # CI/CD pipelines
```

## 🛠️ Tech Stack

### Frontend (Current - Step 1)
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **Animations**: Motion (Framer Motion)
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Notifications**: Sonner

### Backend (Planned - Step 2)
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL via Supabase
- **Cache/Queue**: Redis + Celery
- **Browser Automation**: Playwright
- **AI Orchestration**: LangGraph
- **Auth**: JWT + OAuth (GitHub, Google)

## 📦 Getting Started

### Prerequisites
- Node.js 18.17+
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/bugpilot-ai.git
cd bugpilot-ai

# Install frontend dependencies
cd frontend
pnpm install

# Copy environment variables
cp ../.env.example .env.local

# Start development server
pnpm dev
```

Visit `http://localhost:3000` to see the application.

## 🎨 Design System

- **Dark Mode**: Default theme with full light mode support
- **Colors**: Indigo/Violet accent palette
- **Typography**: Geist Sans + Geist Mono
- **Spacing**: Consistent 4px base unit
- **Border Radius**: 10px default (rounded-xl)
- **Animations**: Subtle, purposeful transitions

## 📁 Project Structure (Frontend)

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Login, signup, password reset
│   │   ├── (dashboard)/       # Protected dashboard routes
│   │   ├── (public)/          # Public marketing pages
│   │   └── layout.tsx         # Root layout with providers
│   ├── components/
│   │   ├── ui/                # Reusable UI components (shadcn-based)
│   │   ├── layout/            # Navbar, Sidebar, Footer
│   │   ├── landing/           # Landing page sections
│   │   └── dashboard/         # Dashboard page components
│   ├── providers/             # React context providers
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility functions
│   ├── types/                 # TypeScript type definitions
│   └── config/                # Configuration constants
├── public/                    # Static assets
└── tailwind.config.ts         # Tailwind configuration
```

## 🧪 Testing

```bash
# Run linting
pnpm lint

# Type checking
pnpm type-check

# Format code
pnpm format

# Production build
pnpm build
```

## 🚢 Deployment

### Frontend (Vercel)
```bash
# Deploy to Vercel
vercel --prod
```

### Backend (Coming in Step 2)
- Docker containers on Kubernetes
- Database on Supabase
- Redis on Upstash/Redis Cloud

## 📋 Roadmap

### Step 1: Frontend Foundation ✅
- [x] Project initialization & monorepo structure
- [x] Design system with dark/light mode
- [x] Navigation & responsive layout
- [x] Landing page (Hero, Features, Pricing, Demo, FAQ)
- [x] Dashboard shell (Sidebar, TopNav, Breadcrumbs)
- [x] All public/auth/dashboard routes
- [x] Reusable UI component library
- [x] SEO, accessibility, performance optimization

### Step 2: Backend & Authentication (Planned)
- [ ] FastAPI backend with PostgreSQL
- [ ] Supabase integration
- [ ] JWT authentication + OAuth
- [ ] User management & RBAC
- [ ] Database models & migrations

### Step 3: Browser Automation (Planned)
- [ ] Playwright test runner service
- [ ] AI agent orchestration with LangGraph
- [ ] Test execution queue (Celery + Redis)
- [ ] Real-time test progress via WebSockets

### Step 4: AI Features (Planned)
- [ ] Autonomous test generation
- [ ] AI bug analysis & root cause detection
- [ ] Code fix suggestions
- [ ] Visual regression detection

### Step 5: Integrations & Polish (Planned)
- [ ] GitHub/GitLab/Slack/Jira/Linear integrations
- [ ] Stripe billing & subscription management
- [ ] Comprehensive test coverage
- [ ] Documentation & API reference

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

- **Documentation**: [docs.bugpilot.ai](https://docs.bugpilot.ai)
- **Community**: [GitHub Discussions](https://github.com/bugpilot/discussions)
- **Email**: support@bugpilot.ai
- **Twitter**: [@bugpilotai](https://twitter.com/bugpilotai)

---

Built with ❤️ for developers who want to ship faster and break less.