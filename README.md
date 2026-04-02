## Prisma setup
```bash
npx prisma generate

# runs seed.ts script file
npx prisma db seed

# creates db if not present
npx prisma db push

# synchronize prisma orm with actual db if done some manual changes
npx prisma db pull
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
