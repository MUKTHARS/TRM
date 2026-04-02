# BRM Metal Frontend 

A modern, responsive frontend application for Titan Forge Metals built with Next.js 14, React 18, and TypeScript. This application provides a comprehensive e-commerce experience for precious metals trading with real-time pricing, product catalog, shopping cart, and user authentication.

## 🚀 Tech Stack

- **Framework**: Next.js 14.2.32 (App Router)
- **UI Library**: React 18.2.0
- **Language**: TypeScript 5.2.2
- **Styling**: Tailwind CSS 3.3.5
- **State Management**: Zustand 4.4.6
- **Form Handling**: React Hook Form 7.47.0 + Zod 3.22.4
- **HTTP Client**: Axios 1.6.0
- **Icons**: Lucide React 0.294.0
- **Notifications**: React Hot Toast 2.4.1
- **UI Components**: Radix UI (Slot), Class Variance Authority

## ✨ Features

### Core Features
- **User Authentication**: Login, registration, password recovery with JWT-based authentication
- **Product Catalog**: Browse, search, and filter precious metals products (Gold, Silver, Platinum, Palladium)
- **Shopping Cart**: Add to cart, quantity management, and cart persistence
- **Checkout Process**: Multi-step checkout with payment integration
- **Real-time Pricing**: Live metal prices with auto-refresh and price charts
- **Sell Calculator**: Multi-metal selling calculator with value estimation
- **User Profile**: Account management, order history, preferences

### Additional Features
- **Responsive Design**: Mobile-first, fully responsive across all devices
- **Dark Mode Ready**: Theme support for light/dark modes
- **Multi-currency**: Currency conversion and display
- **Search & Filters**: Advanced product filtering with debounced search
- **Pagination**: Efficient pagination for product listings
- **Error Handling**: Comprehensive error boundaries and user-friendly error messages
- **Loading States**: Skeleton loaders and loading indicators
- **SEO Optimized**: Meta tags, Open Graph, and Twitter Card support

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── about/             # About Us page
│   │   ├── account/           # User account pages
│   │   ├── auth/              # Authentication pages
│   │   ├── calculator/        # Price calculator
│   │   ├── cart/              # Shopping cart
│   │   ├── checkout/          # Checkout process
│   │   ├── contact/           # Contact page
│   │   ├── education/         # Educational content
│   │   ├── legal/             # Legal pages (Terms, Privacy, etc.)
│   │   ├── pricing/           # Pricing pages
│   │   ├── products/          # Product catalog
│   │   ├── sell/              # Sell metals pages
│   │   ├── services/          # Service pages
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Homepage
│   │   └── providers.tsx      # Context providers
│   │
│   ├── components/            # React components
│   │   ├── layout/            # Layout components (Header, Footer, MainLayout)
│   │   ├── pricing/           # Pricing-related components
│   │   ├── shared/            # Shared/reusable components
│   │   └── ui/                # UI primitives (Button, etc.)
│   │
│   ├── lib/                   # Utility libraries
│   │   ├── api.ts            # API client configuration
│   │   ├── currency.ts       # Currency utilities
│   │   ├── useAuthGuard.ts   # Authentication guard hook
│   │   └── utils.ts          # General utilities
│   │
│   ├── store/                 # Zustand stores
│   │   ├── auth.ts           # Authentication store
│   │   ├── cart.ts           # Shopping cart store
│   │   └── currency.ts       # Currency store
│   │
│   └── types/                 # TypeScript type definitions
│       └── index.ts
│
├── public/                    # Static assets
├── next.config.js             # Next.js configuration
├── tailwind.config.js         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
└── package.json              # Dependencies and scripts
```

## 🛠️ Getting Started

### Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 8.0.0
- **Backend API**: Running backend server (see main README)

### Installation

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repository-url>
   cd gold_webapp/frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env.local` file in the `frontend` directory:
   ```env
   NEXT_PUBLIC_API_URL=https://dev.titanforgemetals.co.uk/api/v1
   NEXT_PUBLIC_APP_URL=http://localhost:3002
   NEXT_PUBLIC_APP_NAME=Titan Forge Metals
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3002](http://localhost:3002)

## 📜 Available Scripts

- `npm run dev` - Start development server on port 3002
- `npm run build` - Build production bundle
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors automatically
- `npm run type-check` - Run TypeScript type checking

## 🔧 Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | Yes | - |
| `NEXT_PUBLIC_APP_URL` | Frontend application URL | Yes | - |
| `NEXT_PUBLIC_APP_NAME` | Application name | No | BRM Metal |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | No | - |

## 🎨 Styling

The application uses **Tailwind CSS** for styling with a custom configuration:

- **Color Palette**: Custom gold, silver, and brand colors
- **Responsive Breakpoints**: Mobile-first approach
- **Animations**: Tailwind Animate plugin for smooth transitions
- **Forms**: Tailwind Forms plugin for consistent form styling
- **Typography**: Tailwind Typography plugin for content styling

### Custom Colors
- `gold-*`: Gold color variants (400-900)
- `brand-*`: Brand color variants
- `accent-*`: Accent colors

## 🔐 Authentication

Authentication is handled through:
- **JWT Tokens**: Stored in HTTP-only cookies
- **Auth Store**: Zustand store for global auth state
- **Protected Routes**: `useAuthGuard` hook for route protection
- **Role-Based Access**: Support for different user roles (Customer, Admin, etc.)

## 🛒 State Management

The application uses **Zustand** for state management:

- **Auth Store** (`store/auth.ts`): User authentication state
- **Cart Store** (`store/cart.ts`): Shopping cart state
- **Currency Store** (`store/currency.ts`): Currency selection and conversion

## 🌐 API Integration

API communication is handled through a centralized API client (`lib/api.ts`):

- **Base Configuration**: Axios instance with interceptors
- **Authentication**: Automatic token injection
- **Error Handling**: Centralized error handling and user notifications
- **Request/Response Interceptors**: For logging and error management

## 📱 Key Pages

### Public Pages
- **Home** (`/`): Landing page with hero, features, and product showcase
- **Products** (`/products`): Product catalog with search and filters
- **Pricing** (`/pricing`): Live metal prices and charts
- **About** (`/about`): Company information
- **Contact** (`/contact`): Contact form and information

### User Pages
- **Login** (`/login`, `/auth/login`): User login
- **Register** (`/register`, `/auth/register`): User registration
- **Profile** (`/account/profile`): User profile management
- **Cart** (`/cart`): Shopping cart
- **Checkout** (`/checkout`): Checkout process

### Service Pages
- **Sell** (`/sell`): Metal selling calculator
- **Sell Process** (`/sell/process`): How selling works
- **Calculator** (`/calculator`): Price calculator
- **Services** (`/services/*`): Various service pages

## 🧩 Key Components

### Layout Components
- **MainLayout**: Main application layout wrapper
- **Header**: Navigation header with search, cart, and user menu
- **Footer**: Site footer with links and information

### Pricing Components
- **LivePrices**: Live metal prices display
- **PriceDashboard**: Comprehensive pricing dashboard
- **PriceTicker**: Scrolling price ticker

### Shared Components
- **ErrorBoundary**: Error boundary for error handling
- **PriceDisplay**: Formatted price display component
- **Button**: Reusable button component with variants

## 🚀 Build & Deployment

### Production Build

```bash
npm run build
```

This will:
- Compile TypeScript
- Optimize and bundle assets
- Generate static pages where possible
- Create production-ready build in `.next/` directory

### Deployment

The application can be deployed to:
- **Vercel** (recommended for Next.js)
- **Netlify**
- **AWS Amplify**
- **Any Node.js hosting** (using `npm run start`)

### Build Analysis

To analyze bundle size:
```bash
ANALYZE=true npm run build
```

## 🧪 Testing

Testing setup includes:
- **Jest**: Unit testing framework
- **React Testing Library**: Component testing
- **Storybook**: Component documentation and testing

## 📝 Code Style

- **ESLint**: Next.js ESLint configuration
- **Prettier**: Code formatting with Tailwind plugin
- **TypeScript**: Strict type checking

## 🚀 CI/CD Deployment

The frontend is automatically deployed to AWS EC2 using GitHub Actions:

- **Trigger**: Automatic deployment on any push to the `dev` branch
- **Workflow**: `.github/workflows/frontend-cicd.yml`
- **Process**:
  1. Builds the Next.js application
  2. Copies build files and dependencies to EC2
  3. Starts the frontend service with PM2
  4. Manages environment configuration for dev/production

## 🔍 Performance Optimizations

- **Code Splitting**: Automatic code splitting by Next.js
- **Image Optimization**: Next.js Image component
- **Lazy Loading**: Dynamic imports for heavy components
- **Bundle Optimization**: Tree shaking and minification
- **Static Generation**: Static page generation where possible

## 🐛 Troubleshooting

### Build Errors
- Clear `.next` directory: `rm -rf .next`
- Clear node_modules: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`

### API Connection Issues
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`
- Ensure backend server is running
- Check CORS configuration on backend

### Styling Issues
- Clear Tailwind cache
- Verify `tailwind.config.js` configuration
- Check for conflicting CSS

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Zustand Documentation](https://zustand-demo.pmnd.rs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## 📄 License

This project is part of Titan Forge Metals.

---


