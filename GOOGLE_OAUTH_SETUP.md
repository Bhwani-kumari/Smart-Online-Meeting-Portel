# Gmail OAuth Setup Guide

## ✅ What's Been Done

Your meeting app now supports:
- **Gmail/Google OAuth Login** - Users can register with Gmail and login directly
- **Email/Password Auth** - Existing login still works
- **Auto-Registration** - New Google users are automatically registered

## 🔧 Setup Steps

### Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the **Google+ API**
4. Go to **Credentials** → **Create OAuth 2.0 credentials** → **Web Application**
5. Add Authorized JavaScript origins:
   - `http://localhost:3000` (development)
   - Your production domain
6. Add Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `your-production-domain/api/auth/callback/google`

### Step 2: Update Environment Variables

Edit `.env.local` and add:

```env
GOOGLE_CLIENT_ID=your_client_id_from_console
GOOGLE_CLIENT_SECRET=your_client_secret_from_console
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_a_random_string_here
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### Step 3: Restart Your App

```bash
npm run dev
```

## 📱 How It Works

### For New Users:
1. Click "Sign in with Google" on login page
2. Authenticate with Google
3. User is automatically registered in your system
4. Redirected to dashboard

### For Returning Users:
1. Click "Sign in with Google"
2. Google recognizes them
3. Direct login to dashboard

### Email/Password Users:
- Can still use traditional email+password login
- No changes to existing system

## 🔐 Security Notes

- Never commit `.env.local` to git
- Change `NEXTAUTH_SECRET` in production
- Use HTTPS in production
- Keep CLIENT_SECRET secure

## 📍 File Changes

Updated files:
- `auth.ts` - NextAuth configuration with Google provider
- `app/api/auth/[...nextauth]/route.ts` - NextAuth API route
- `app/login/page.tsx` - Added Google button
- `app/register/page.tsx` - Added Google signup button
- `.env.local` - Environment configuration

## ✨ Features

- ✅ One-click Google login
- ✅ Automatic user registration
- ✅ JWT session management
- ✅ Backward compatible with email/password
- ✅ Mock user storage support

## 🚀 Next Steps

1. Get Google OAuth credentials
2. Update `.env.local`
3. Restart server
4. Test "Sign in with Google" button

## 🆘 Troubleshooting

**"Provider not configured"**
- Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in `.env.local`
- Restart server after updating env variables

**"Redirect URI mismatch"**
- Ensure `http://localhost:3000/api/auth/callback/google` is listed in Google Console

**Users not being saved**
- Check browser console for errors
- Verify auth.ts is properly configured

