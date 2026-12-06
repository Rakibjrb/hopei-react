# E-Commerce Web Application

A modern E-Commerce web application built with React, TypeScript, Tailwind CSS, shadcn/ui, and Redux Toolkit (`createAsyncThunk`). It fetches product data from the Fake Store API and organizes the user experience across three distinct layouts.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS, shadcn/ui
- **State Management:** React Redux, `@reduxjs/toolkit` (`createAsyncThunk`)
- **Routing:** React Router DOM
- **API:** Fake Store API (`https://fakestoreapi.com`)

## Layouts & Pages

### 1. Main Layout (`MainLayout.tsx`)

Designed for general visitors and shoppers to browse and purchase products. Includes a top **Navbar** and a bottom **Footer**.

- **Home Page (`/`):** Hero banner, featured products, and category highlights.
- **Shop / Products Page (`/products`):** Full product catalog with search and category filtering (loaded via `createAsyncThunk`).
- **Product Details Page (`/products/:id`):** Detailed view of a single product including image, price, rating, description, and an `Add to Cart` action.
- **Cart Page (`/cart`):** List of items added to the cart, quantity controls, and subtotal calculation.
- **Checkout Page (`/checkout`):** Shipping details and order confirmation form.
- **404 Not Found Page (`*`):** Fallback page for invalid routes.

### 2. Auth Layout (`AuthLayout.tsx`)

A minimal, centered layout dedicated to authentication flows without the main Navbar or Footer.

- **Login Page (`/login`):** User sign-in form with email and password.
- **Register Page (`/register`):** New account registration form.
- **Forgot Password Page (`/forgot-password`):** Password recovery request form.

### 3. Dashboard Layout (`DashboardLayout.tsx`)

Designed for admin and account management. Features a persistent **Sidebar** on the left and a main content area on the right.

- **Dashboard Overview (`/dashboard`):** Summary cards displaying total products, orders, and revenue metrics.
- **Manage Products (`/dashboard/products`):** Tabular view of products loaded from the API.
- **Orders List (`/dashboard/orders`):** Customer order history and status tracking.
- **Profile Settings (`/dashboard/profile`):** User or administrator account settings.

### AGENT instructions

- write optimized code with (DRY principles)
- after completed every page or sections run following git commands

```
git add .
git commit -m "write commit message here"
git push
```

- must follow the project folder structure
