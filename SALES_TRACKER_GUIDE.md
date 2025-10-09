# 📊 Sales Tracker Guide

Your sales pipeline tracking system!

---

## 📁 FILE: sales_tracker.csv

This CSV file tracks all your prospects and sales activities.

### How to Use:

1. **Open in Google Sheets:**
   - Go to sheets.google.com
   - File → Import → Upload → Select `sales_tracker.csv`
   - Now you can edit online and share with team

2. **Open in Excel:**
   - Double-click `sales_tracker.csv`
   - Save as `.xlsx` for full Excel features

3. **Open in LibreOffice/Numbers:**
   - Import the CSV file
   - Works on Mac, Linux, Windows

---

## 📋 COLUMN DEFINITIONS

| Column | Description | Example |
|--------|-------------|---------|
| **Company Name** | Name of the transportation company | "Yellow Cab Co" |
| **Contact Name** | Decision maker's name | "John Smith" |
| **Phone** | Company phone number | "555-123-4567" |
| **Email** | Contact email address | "john@yellowcab.com" |
| **City** | City where company operates | "Los Angeles" |
| **State** | State abbreviation | "CA" |
| **Type** | Business type | Taxi, Limo, Party Bus, Shuttle |
| **Drivers Est** | Estimated number of drivers | 10 |
| **Status** | Lead status | Cold, Warm, Hot, Demo, Negotiating, Closed, Lost |
| **First Contact Date** | Date you first reached out | "2025-01-15" |
| **Last Contact Date** | Most recent contact | "2025-01-20" |
| **Next Follow Up** | When to follow up next | "2025-01-25" |
| **Email Sent** | Did you send email? | Yes/No |
| **Call Made** | Did you call them? | Yes/No |
| **Demo Scheduled** | Is demo booked? | Yes/No |
| **Demo Date** | When is the demo? | "2025-01-22 2:00 PM" |
| **Notes** | Any important notes | "Interested in Professional plan" |
| **Estimated MRR** | Monthly revenue if they sign | 99, 299, 799 |
| **Probability %** | Likelihood of closing | 10%, 25%, 50%, 75%, 90% |
| **Weighted Value** | MRR × Probability | Auto-calculate |

---

## 🎯 STATUS DEFINITIONS

| Status | Meaning | Probability | Next Action |
|--------|---------|-------------|-------------|
| **Cold** | Never contacted | 10% | Send first email |
| **Warm** | Responded to email/call | 25% | Book demo |
| **Hot** | Interested, demo scheduled | 50% | Conduct demo |
| **Demo** | Demo completed | 75% | Send proposal |
| **Negotiating** | Discussing terms | 90% | Close deal |
| **Closed** | Customer signed up! | 100% | Onboard customer |
| **Lost** | Not interested | 0% | Follow up in 3 months |

---

## 📈 HOW TO TRACK YOUR PIPELINE

### Daily Updates:
1. Add new prospects you find
2. Update status after each contact
3. Log email/call activities
4. Schedule next follow-ups
5. Update probability as leads progress

### Weekly Review:
1. Calculate total pipeline value (sum of Weighted Value)
2. Review all "Next Follow Up" dates
3. Move stale leads to "Lost" or re-engage
4. Celebrate closed deals!

### Monthly Analysis:
1. How many prospects contacted?
2. What's your email → demo conversion rate?
3. What's your demo → close conversion rate?
4. Average time from first contact to close?
5. Which lead sources work best?

---

## 💰 PIPELINE VALUE CALCULATOR

**Formula:** Estimated MRR × Probability % = Weighted Value

**Example Pipeline:**
- 10 Cold leads × $299 × 10% = $299
- 5 Warm leads × $299 × 25% = $374
- 3 Hot leads × $299 × 50% = $448
- 2 Demo leads × $299 × 75% = $448
- 1 Negotiating × $299 × 90% = $269

**Total Weighted Pipeline: $1,838**

This means you can expect ~$1,838 MRR to close from your current pipeline.

---

## 🎯 SALES ACTIVITY GOALS

### Daily Goals:
- [ ] Add 10 new prospects
- [ ] Send 10 cold emails
- [ ] Make 10 cold calls
- [ ] Follow up with 5 existing leads
- [ ] Book 1-2 demos

### Weekly Goals:
- [ ] 50 new prospects added
- [ ] 50 emails sent
- [ ] 50 calls made
- [ ] 5-10 demos booked
- [ ] 1-2 deals closed

### Monthly Goals:
- [ ] 200 prospects added
- [ ] 200 emails sent
- [ ] 200 calls made
- [ ] 20-40 demos conducted
- [ ] 5-10 customers signed
- [ ] $500-$3,000 MRR added

---

## 📊 SAMPLE METRICS TO TRACK

### Conversion Rates:
- **Email Response Rate:** (Responses / Emails Sent) × 100
  - Target: 10-20%
- **Call Connect Rate:** (Conversations / Calls Made) × 100
  - Target: 20-30%
- **Demo Booking Rate:** (Demos Booked / Contacts Made) × 100
  - Target: 5-10%
- **Demo → Close Rate:** (Closed / Demos) × 100
  - Target: 20-40%

### Activity Metrics:
- Emails sent per day
- Calls made per day
- Demos conducted per week
- Average time to close
- Average deal size

### Revenue Metrics:
- Total MRR (Monthly Recurring Revenue)
- New MRR added this month
- Churn rate (customers lost)
- Net MRR growth
- Average revenue per customer

---

## 🔥 PRO TIPS

### 1. Update in Real-Time
Don't wait until end of day. Update immediately after each contact.

### 2. Set Reminders
Use the "Next Follow Up" column to set calendar reminders.

### 3. Be Honest with Probability
Don't inflate probabilities. Be realistic for accurate forecasting.

### 4. Track Everything
Even "No" responses are valuable data. Track why they said no.

### 5. Review Weekly
Every Friday, review your pipeline and plan next week's activities.

### 6. Celebrate Wins
When you close a deal, celebrate! Update status to "Closed" and share the win.

### 7. Learn from Losses
When you lose a deal, note why in the Notes column. Learn and improve.

---

## 📱 MOBILE TRACKING

### Google Sheets App:
1. Install Google Sheets app on phone
2. Open your sales tracker
3. Update on the go after calls/meetings

### Quick Update Template:
```
Company: [Name]
Status: [Cold/Warm/Hot]
Action: [Email/Call/Demo]
Next: [Follow up date]
Notes: [Key points]
```

---

## 🎯 EXAMPLE WORKFLOW

### Monday Morning:
1. Open sales tracker
2. Review "Next Follow Up" column
3. Create list of people to contact today
4. Send 10 emails
5. Make 10 calls
6. Update tracker after each contact

### After Each Contact:
1. Update "Last Contact Date"
2. Update "Status" if changed
3. Check "Email Sent" or "Call Made"
4. Add notes about conversation
5. Set "Next Follow Up" date
6. Update "Probability %" if needed

### Friday Afternoon:
1. Review week's activities
2. Calculate total pipeline value
3. Count demos booked
4. Celebrate closed deals
5. Plan next week's targets

---

## 📈 ADVANCED: FORMULAS FOR GOOGLE SHEETS

### Weighted Value (Column T):
```
=R2*S2
```
(Estimated MRR × Probability %)

### Total Pipeline Value:
```
=SUM(T:T)
```

### Count by Status:
```
=COUNTIF(I:I,"Hot")
```

### Average Deal Size:
```
=AVERAGE(R:R)
```

### Conversion Rate:
```
=COUNTIF(I:I,"Closed")/COUNTA(A:A)*100
```

---

## 🚀 GETTING STARTED

### Step 1: Import to Google Sheets
1. Go to sheets.google.com
2. File → Import → Upload
3. Select `sales_tracker.csv`
4. Click "Import data"

### Step 2: Add Your First Prospects
1. Find 10 local taxi/limo companies
2. Add their info to the tracker
3. Set status to "Cold"
4. Set "Next Follow Up" to today

### Step 3: Start Contacting
1. Send first email (use template from SALES_MATERIALS.md)
2. Check "Email Sent" = Yes
3. Update "First Contact Date"
4. Set "Next Follow Up" to 3 days from now

### Step 4: Track Progress
1. Update after every contact
2. Move leads through the pipeline
3. Book demos
4. Close deals!

---

## 💡 QUICK WINS

### Week 1 Goal:
- Add 50 prospects
- Send 50 emails
- Make 50 calls
- Book 3-5 demos
- Close 1 deal

### If you do this:
- 1 customer × $299 = $299 MRR
- Annualized: $3,588/year
- From just 1 week of work!

---

## 📞 NEED HELP?

If you have questions about using the tracker:
1. Check this guide
2. Google Sheets has built-in help
3. YouTube: "How to use Google Sheets for CRM"

---

**NOW GO FILL IT WITH PROSPECTS! 📊💰🚀**

