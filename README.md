# 🚀 Smart Ads Manager (SAM)

A full-stack Google Ads campaign management platform with AI-powered ad generation. Built with Node.js, Express, Handlebars, Bootstrap 5, JWT, MySQL & Sequelize.

![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![Express](https://img.shields.io/badge/Express-4.x-blue) ![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple) ![MySQL](https://img.shields.io/badge/MySQL-8.x-orange)

## ✨ Features

- **Google Ads Integration** - Connect your Google Ads account via OAuth2
- **AI Ad Generator** - Generate high-performing Responsive Search Ads with AI
- **Campaign Management** - Full CRUD for campaigns, ad groups, ads & keywords
- **Performance Dashboard** - Visual analytics with Chart.js
- **Keyword Research** - Suggest keywords with competition analysis
- **JWT Authentication** - Secure auth with Google OAuth2 support
- **NestJS-like Architecture** - Modular, clean, scalable structure

## 🏗️ Architecture

```
src/
├── config/           # App, DB, JWT, Google Ads config
├── common/           # Shared middleware, guards, exceptions, utils
│   ├── exceptions/   # HTTP exception classes
│   ├── guards/       # Auth & role guards
│   ├── interceptors/ # Response interceptor
│   ├── middleware/    # Error handler, logger, rate limiter
│   ├── pipes/        # Validation pipe
│   └── utils/        # Helpers & constants
├── database/         # Sequelize init, associations, migrations
├── modules/          # Feature modules (NestJS-style)
│   ├── auth/         # Authentication (JWT + Google OAuth)
│   ├── users/        # User model
│   ├── campaigns/    # Campaign CRUD
│   ├── ad-groups/    # Ad Group management
│   ├── ads/          # Ad management
│   ├── keywords/     # Keyword management
│   ├── google-ads/   # Google Ads API integration
│   ├── ai-generator/ # AI-powered ad generator
│   └── dashboard/    # Dashboard analytics
└── views/            # Handlebars templates
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MySQL 8.x
- Google Ads Developer Token (optional)

### Installation

```bash
# Clone repository
git clone https://github.com/noredinebahri/SAM.git
cd SAM

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your database credentials

# Create database
mysql -u root -p -e "CREATE DATABASE smart_ads_manager;"

# Start development server
npm run dev
```

### Configuration

Edit `.env` file:
- `DB_*` - MySQL connection settings
- `JWT_SECRET` - Change for production
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` - Google OAuth2 credentials
- `GOOGLE_ADS_DEVELOPER_TOKEN` - Google Ads API access

## 🎯 Tech Stack

| Technology | Purpose |
|---|---|
| **Express.js** | HTTP server & routing |
| **Handlebars** | Server-side templating |
| **Bootstrap 5.3** | UI framework |
| **Sequelize** | MySQL ORM |
| **JWT** | Authentication |
| **Passport.js** | Google OAuth2 |
| **Chart.js** | Dashboard charts |
| **google-ads-api** | Google Ads API |
| **Winston** | Logging |
| **Helmet** | Security headers |

## 📜 License

MIT
