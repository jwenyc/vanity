# Vanity

**Short-term sublets in NYC, verified by where you work or study.**

Live site: [vanitysublets.com](https://vanitysublets.com)

Vanity is a sublet marketplace for students and young professionals in New York. Finding a short-term place in NYC usually means scrolling Facebook groups full of unverified posts and scam risk. Vanity makes every user sign up with their email, then shows a verified badge for their school or company domain, so renters and hosts know who they're dealing with before they message.

I built it as a personal project to learn how to take a product from idea to launch on my own.

## Features

- **Verified profiles:** signup email domain shows as a trust badge (e.g. a school or company), with free email providers flagged
- **Listings:** hosts post sublets with photos, dates, price, amenities, and neighborhood; listings auto-expire once the end date passes
- **Search and browse:** filter by neighborhood, price, dates, and amenities, plus neighborhood guides
- **Discover:** a swipe-style deck for browsing listings quickly
- **Messaging:** renters and hosts chat in-app, send offers, and leave reviews after a stay
- **Safety:** admin approval before listings go live, a report button, and safety notices
- **Email notifications** for new messages and listing activity

## Tech stack

- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Backend:** Supabase (Postgres database, auth, file storage, row-level security)
- **Hosting:** Vercel, with a daily scheduled job
- **Other:** Resend (email), Sentry (error monitoring), Vitest (tests)

## What I learned

The product was the easier half. Getting users was harder: I did outreach in Facebook housing groups to people looking for sublets and roommates, and learned firsthand how much distribution matters for a marketplace that needs both hosts and renters.

## Built with

I built Vanity using Claude Code as an AI coding partner, directing the product, features, and design decisions.
