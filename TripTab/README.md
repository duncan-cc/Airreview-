# TripTab

Split holiday expenses with friends. Track who paid what, manage a shared kitty, record loans, and settle up with the minimum number of transfers.

## Requirements

- Xcode 15 or later
- iOS 17 or later
- macOS 14 (Sonoma) or later (for building)

---

## Setup — Step by Step

### 1. Clone this repo

```bash
git clone https://github.com/YOUR_USERNAME/TripTab.git
cd TripTab
```

### 2. Create the Xcode project

1. Open **Xcode**
2. Go to **File → New → Project**
3. Choose **iOS → App** and click Next
4. Fill in:
   - **Product Name:** `TripTab`
   - **Team:** your Apple Developer account
   - **Bundle Identifier:** `com.yourname.triptab` (anything unique)
   - **Interface:** SwiftUI
   - **Language:** Swift
   - Leave **Use Core Data** unchecked (we use SwiftData instead)
5. **Save the project inside the cloned repo folder** — so the `.xcodeproj` sits next to the `TripTab/` source folder

### 3. Replace the default source files

Xcode creates a `ContentView.swift` and a `TripTabApp.swift` by default. Replace them:

1. In Xcode's file navigator (left sidebar), right-click the `TripTab` group
2. Choose **Add Files to "TripTab"**
3. Navigate to the cloned repo's `TripTab/` folder
4. Select all the folders: `Models`, `Views`, `Logic`, and the `TripTabApp.swift`
5. Make sure **"Copy items if needed"** is **unchecked** (the files are already in the right place)
6. Click **Add**
7. Delete the original `ContentView.swift` Xcode created (right-click → Delete → Move to Trash)

### 4. Run the app

1. Select your iPhone from the device picker at the top of Xcode (or choose a simulator)
2. Press **⌘R** (or the play button)
3. The app will build and launch

---

## Project Structure

```
TripTab/
├── TripTabApp.swift          # App entry point
├── Models/
│   ├── Trip.swift            # Trip with members, expenses, kitty, loans
│   ├── Person.swift          # A member of a trip
│   ├── Expense.swift         # A shared expense
│   ├── ExpenseSplit.swift    # One person's share of an expense
│   ├── KittyTransaction.swift# Contribution to or spend from the kitty
│   ├── Loan.swift            # Money lent between members
│   └── LoanRepayment.swift   # A repayment against a loan
├── Logic/
│   └── SettlementCalculator.swift  # Debt simplification algorithm
└── Views/
    ├── ContentView.swift     # Trip list home screen
    ├── Components/
    │   └── PersonBadge.swift # Coloured avatar circle
    ├── Trips/                # Trip list, detail, new trip
    ├── Expenses/             # Expense list, row, add expense
    ├── Kitty/                # Kitty view, add contribution/spend
    ├── Loans/                # Loan list, row, add loan, add repayment
    ├── Members/              # Add member sheet
    └── Settlement/           # Settle up view with simplified transfers
```

---

## How it works

### Settlement algorithm

1. For each person, calculate their **net balance**: what they paid in minus what they owe
2. Positive balance = they are owed money
3. Negative balance = they owe money
4. Match the largest creditor with the largest debtor, record a transfer, repeat
5. This produces the **minimum number of transfers** needed to settle up

### Kitty

Kitty contributions and spends feed into the settlement calculation — contributors are credited, and spends are divided equally among all trip members.

### Loans

Loans are tracked separately (lender → borrower). The outstanding balance (original amount minus any repayments) feeds into the final settlement.

---

## Roadmap

- [x] Multiple trips with isolated data
- [x] Add members with colour avatars
- [x] Log expenses (equal split)
- [x] Shared kitty
- [x] Person-to-person loans with repayments
- [x] Debt simplification (minimum transfers)
- [ ] iCloud sync via CloudKit shared zones
- [ ] Invite friends via share sheet
- [ ] Custom split amounts / percentages
- [ ] Multiple currencies with conversion
- [ ] Export to PDF
