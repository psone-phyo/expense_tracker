# ─────────────────────────────────────────────────────────────────────────────
# Expense Tracker image, built in two stages
#
# Stage 1: Node builds the React app into static files (HTML/CSS/JS + sw.js).
# Stage 2: nginx serves those files. Node isn't needed at runtime.
# ─────────────────────────────────────────────────────────────────────────────

# ---------- Stage 1: build ----------
FROM node:26-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite bakes VITE_ variables into the JavaScript at BUILD time, so they are
# build args, not runtime env. The anon key is public by design (Row Level
# Security protects the data), so it's fine for it to end up in the bundle.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
    VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# tsc type-check -> vite build -> dist/ (incl. manifest + service worker)
RUN npm run build

# ---------- Stage 2: serve ----------
FROM nginx:1.27-alpine

COPY deploy/nginx/container.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
