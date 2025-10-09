# 🚀 Landing Page Deployment - Quick Guide

Deploy your FleetFlow landing page to the internet in 5 minutes!

---

## ⚡ FASTEST METHOD: VERCEL (RECOMMENDED)

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Deploy
```bash
cd /home/joshua/Downloads/PonyXpress-main/frontend/pages
vercel deploy --prod
```

### Step 3: Follow Prompts
- Set up and deploy? **Y**
- Link to existing project? **N**
- Project name? **fleetflow-landing**
- Directory? **./  (just press Enter)**
- Override settings? **N**

### Step 4: Done!
You'll get a URL like: `https://fleetflow-landing.vercel.app`

**Your landing page is LIVE!** 🎉

---

## 🌐 ALTERNATIVE: NETLIFY

```bash
npm install -g netlify-cli
cd /home/joshua/Downloads/PonyXpress-main/frontend/pages
netlify deploy --prod
```

---

## 📧 AFTER DEPLOYMENT

### Update Contact Info

Once you have your real email/phone, update the landing page:

1. Open `frontend/pages/b2b-landing.html`
2. Find and replace:
   - `hello@fleetflow.app` → `your-email@example.com`
   - `1-888-555-FLOW (3569)` → `your-phone-number`
3. Redeploy: `vercel deploy --prod`

---

## ✅ TEST YOUR DEPLOYMENT

Visit your URL and check:
- [ ] Page loads correctly
- [ ] All sections visible
- [ ] Email links work
- [ ] Mobile responsive
- [ ] Fast loading (under 3 seconds)

---

**THAT'S IT! YOUR LANDING PAGE IS LIVE! 🚀**

Share it with prospects:
- In cold emails
- During phone calls
- In your email signature
- On social media

