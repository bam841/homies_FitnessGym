# Homies Fitness Gym · Business rules

Use these rules when mockup content conflicts with the implementation brief. Keep all dates and times in Asia/Manila for one branch, open every day from 06:00 to 22:00. Currency is PHP.

## 1. Who can do what

- Guests may view the finished landing page. Protect all bookings and gym use. A guest starting a booking signs in with Google and returns to the intended action under their own account. Revalidate the selections on return.
- Google is the only member sign-in method for this release. No anonymous walk-ins. Members see their own dashboard, attendance, QR, membership, bookings, PT progress and notices.
- Trainers manage their own blocked dates, assigned requests, client schedule and session attendance. They cannot change hours, rates, website content or financial records.
- The existing owner/admin is also the receptionist. This account records cash, approves bookings, scans entry and checkout, manages stock, POS, machines and expenses, and alone can view or export financial reports. Audit staff actions with actor, time, action, affected record and result.
- No separate receptionist. No trainer account creation in the admin portal. Developer-managed changes cover trainer provisioning, website content and rate changes. Preserve the existing owner account and role throughout.

## 2. Approved rates

| Product | Regular | Student | What it grants |
|---|---:|---:|---|
| Daily | ₱250 | ₱200 | Gym access for the approved local day |
| Monthly | ₱1,699 | ₱1,399 | One calendar month of gym access |
| Annual club | ₱1,000 | ₱850 | One year of perks only. Mention locker use. Additional benefits await the gym owner. |
| PT single | ₱300 | ₱300 | One scheduled two-hour session |
| PT package | ₱2,000 | ₱2,000 | Twelve scheduled two-hour sessions |

Remove weekly plans from new sales and registration. Keep historical records. No student ID verification step. All coaches charge the same rate. Admin cannot edit prices in the dashboard. Calculate prices once from a shared catalog. A club membership alone never opens general gym access.

## 3. Passes, cash and renewals

- A submitted request has one hour for confirmation. Record payment in cash at the gym only. Admin confirms after receiving cash. Pending, declined and expired requests grant no new benefits. Never activate on signup or submission.
- A new monthly pass starts on admin confirmation. Dec 29 to Jan 29 means calendar-month arithmetic. In shorter months clamp to the last valid day, including leap years. Early renewal extends from the current end, preserving unused time. A lapsed subscription starts again at approval.
- The exported daily rule ends at the next Manila midnight. Treat this as the working default. A daily renewal while active adds the next local day. Track annual perks separately from gym entry.
- No cancellation or refund after settlement. Downloadable receipts, online payment options and automatic trainer commissions are outside this release.
- Email members three days and one day before monthly access or annual club benefits expire. Skip daily passes. A renewal invalidates reminders for the old end date. Include the plan, exact local expiration and renewal link. Do not mark a reminder as sent until the provider confirms acceptance.

## 4. Attendance

- Staff scan a rotating personal QR on the member's phone. No member-number entry, printed static pass, simulation button or manual check-in. Record arrival and departure times.
- Allow multiple real visits each day. Count one streak day per local date with a successful check-in. Reject expired general access. PT has its own limited attendance path under section 5.
- Denied scans and checkout events never increase the streak. A checkout is distinct from a new arrival.

## 5. Personal training

- Allow PT without buying a gym pass. Allow QR entry for a confirmed PT appointment from 15 minutes before it starts until the appointment ends, even with no current gym pass. Identify this as PT-only access. A PT booking never grants general gym membership. Use two-hour blocks throughout the opening day. The proposed fixed starts are 06:00, 08:00, 10:00, 12:00, 14:00, 16:00, 18:00 and 20:00.
- One coach and one client per session. Adjacent sessions are allowed. Coaches can block whole dates only. Reflect each block and reopening in trainer, admin and member calendars.
- Single sessions require one chosen time. Packages require all 12 distinct future slots with one coach at submission. The coach approves the entire schedule once. Admin confirms the package payment once. A member may combine a monthly pass with a PT package. PT has no separate expiry and may outlast the pass. No floating unscheduled credits.
- Hold all requested times for one hour total from submission. Trainer accepts first. Admin then confirms cash before the original deadline. Coach acceptance does not restart the clock. Decline or timeout releases all held slots. Never partially sell a package.
- Confirmed appointments are final. No member cancellation, rescheduling or refunds. Mark a missed appointment as missed and used, with no replacement booking. Count a completed or missed appointment exactly once.
- For the 06:00 appointment, the 15-minute rule implies 05:45 eligibility for that client only. Confirm front-desk staffing before launch. General opening stays at 06:00.

## 6. Stock, equipment and reporting

- Use a built-in cash POS for gym products such as whey protein, creatine, supplements and merchandise. Admin manages quantities, restocks and sales. Deduct stock and record revenue together. Notify the admin at low stock.
- Show equipment maintenance on the member dashboard and remove the active notice once resolved. Provide a repair expense amount field in equipment. Only an explicit admin entry creates that cost.
- Admin enters other expenses such as utilities, rent, salaries and maintenance. Provide daily, weekly, monthly and yearly reports with PDF and Excel exports. Include only settled sales and confirmed payments. Show expenses separately. Restrict reports and exports to the existing owner.
