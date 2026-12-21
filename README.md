# OjaVendor

OjaVendor is a Nigerian local-services marketplace frontend built with Next.js
App Router, TypeScript, and CSS Modules.

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the marketplace.

## Project structure

- `app/` contains the App Router pages and global styles.
- `components/` contains reusable homepage, directory, and workspace UI.
- `data/` contains sample marketplace data.
- `hooks/` contains reusable React hooks.
- `lib/` contains shared utility functions.
- `public/` is reserved for static images, icons, and logos.
- `types/` contains shared TypeScript types.

The homepage is composed from reusable sections in `components/home/`. Page and
feature styles live in CSS Modules; `app/globals.css` is reserved for global
tokens, resets, and typography.
