# Friend Info — Short Video App Starter

A responsive React + Vite starter for **Friend Info**. It includes a short-video feed UI, Supabase email authentication, video uploads to Supabase Storage, comments, likes, bookmarks, and a starter SQL schema with Row Level Security.

## Important scope note

This is a working starter/MVP, not a TikTok-scale production platform. The feed, sign-in, upload, likes, comments, and bookmarks are wired to Supabase. Following UI, inbox, full profile management, DMs, live streaming, duet/stitch, advanced editing, moderation dashboard, recommendations, notification generation, and video transcoding are planned follow-up features. Demo videos appear until you connect a Supabase project and upload real videos.

## Requirements

- Node.js 20 LTS or newer (use a currently supported LTS version).
- A Supabase account/project.
- Internet connection for package installation and hosted services.
- Windows 10 is supported. On a 4 GB RAM PC, close heavy apps and avoid running many browser tabs.

## 1. Create Supabase project

1. Open https://supabase.com/ and create a project.
2. In Project Settings → API, copy the Project URL and `anon` / publishable key.
3. Copy `.env.example` to a new file named `.env` in the project root.
4. Put your values in `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Never put a Supabase `service_role` key in this frontend project. Never share it with Gemini or publish it.

## 2. Create database and storage

1. In Supabase, open SQL Editor.
2. Open `supabase/schema.sql` from this project.
3. Copy all SQL and run it in SQL Editor.
4. Check Storage and confirm that the `videos` bucket exists.
5. In Authentication → URL Configuration, add your local URL `http://localhost:5173` to allowed redirect URLs.
6. For testing, configure email confirmation as desired in Authentication settings.

## 3. Run on Windows

1. Extract the ZIP.
2. Open the extracted `Friend_Info` folder.
3. In the folder address bar type `cmd` and press Enter.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL shown by Vite, usually `http://localhost:5173`.

If PowerShell blocks npm scripts, use Command Prompt (`cmd`) rather than changing system security settings.

## 4. Build

```bash
npm run build
```

The production website files are created in `dist/`.

## Features in this starter

- Responsive dark visual design and Friend Info branding.
- Vertical short-video feed with autoplay/pause based on visibility.
- For You and Following feed tabs (Following is a starter UI; relationship query is a next step).
- Search within currently loaded videos.
- Supabase email sign-up and login.
- Upload videos to the `videos` Storage bucket (100 MB starter limit).
- Likes, comments and bookmarks for signed-in users.
- SQL schema for profiles, videos, likes, comments, follows, bookmarks, notifications and reports.
- Row Level Security policies.

## Before public launch

This starter must be extended and security-reviewed before a public launch. In particular:
- Implement server-side notification triggers and moderation workflows.
- Add real follow/unfollow database operations and profile pages.
- Add private-account access checks and enforce follower-only video visibility in RLS.
- Add pagination, rate limits, abuse/spam controls, reporting review tools and account deletion.
- Add video processing/transcoding, thumbnails, adaptive streaming and CDN delivery.
- Add upload quotas, storage cleanup, backups and monitoring.
- Add privacy policy, terms, copyright process and age-appropriate safety controls.
- Do not expose admin/service-role credentials in frontend code.
- Test all RLS policies using separate test accounts before production.

## Suggested next milestones

1. Profiles, follow/unfollow, followers/following lists.
2. Proper like/comment counts and notification triggers.
3. Search users, hashtags and categories.
4. Inbox and safe direct messaging.
5. Admin moderation dashboard and reporting workflow.
6. Video processing and recommendation ranking.
7. Duet/stitch, editor, sound library and live streaming.
8. Android packaging after the web app is stable.
