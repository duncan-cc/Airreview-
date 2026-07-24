import Foundation

struct Transfer: Identifiable {
    let id = UUID()
    let from: Person
    let to: Person
    let amount: Double
}

struct SettlementCalculator {

    static func calculate(trip: Trip) -> [Transfer] {
        var balances: [UUID: Double] = [:]
        var personMap: [UUID: Person] = [:]

        for member in trip.members {
            balances[member.id] = 0
            personMap[member.id] = member
        }

        // Group expenses: payer gains, each split person loses their share
        for expense in trip.expenses {
            guard let payer = expense.paidBy else { continue }
            balances[payer.id, default: 0] += expense.amount
            for split in expense.splits {
                guard let person = split.person else { continue }
                balances[person.id, default: 0] -= split.amount
            }
        }

        // Kitty: contributor gains, all members lose equal share of each spend
        let memberCount = max(1, trip.members.count)
        for transaction in trip.kittyTransactions {
            switch transaction.type {
            case .contribution:
                guard let contributor = transaction.contributor else { continue }
                balances[contributor.id, default: 0] += transaction.amount
            case .spend:
                let share = transaction.amount / Double(memberCount)
                for member in trip.members {
                    balances[member.id, default: 0] -= share
                }
            }
        }

        // Loans: lender gains outstanding, borrower loses it
        for loan in trip.loans {
            guard let lender = loan.lender, let borrower = loan.borrower else { continue }
            let outstanding = loan.outstanding
            guard outstanding > 0.01 else { continue }
            balances[lender.id, default: 0] += outstanding
            balances[borrower.id, default: 0] -= outstanding
        }

        // Greedy simplification: match largest creditor with largest debtor
        var creditors = balances.compactMap { id, bal -> (Person, Double)? in
            guard bal > 0.01, let p = personMap[id] else { return nil }
            return (p, bal)
        }.sorted { $0.1 > $1.1 }

        var debtors = balances.compactMap { id, bal -> (Person, Double)? in
            guard bal < -0.01, let p = personMap[id] else { return nil }
            return (p, abs(bal))
        }.sorted { $0.1 > $1.1 }

        var transfers: [Transfer] = []
        var ci = 0, di = 0

        while ci < creditors.count && di < debtors.count {
            let (creditor, credit) = creditors[ci]
            let (debtor, debt) = debtors[di]
            let amount = min(credit, debt)

            transfers.append(Transfer(from: debtor, to: creditor, amount: amount))

            creditors[ci] = (creditor, credit - amount)
            debtors[di] = (debtor, debt - amount)

            if creditors[ci].1 < 0.01 { ci += 1 }
            if debtors[di].1 < 0.01 { di += 1 }
        }

        return transfers
    }

    static func netBalance(for person: Person, in trip: Trip) -> Double {
        var balance = 0.0
        let memberCount = max(1, trip.members.count)

        for expense in trip.expenses {
            if expense.paidBy?.id == person.id {
                balance += expense.amount
            }
            for split in expense.splits where split.person?.id == person.id {
                balance -= split.amount
            }
        }

        for transaction in trip.kittyTransactions {
            switch transaction.type {
            case .contribution where transaction.contributor?.id == person.id:
                balance += transaction.amount
            case .spend:
                balance -= transaction.amount / Double(memberCount)
            default:
                break
            }
        }

        for loan in trip.loans {
            let outstanding = loan.outstanding
            if loan.lender?.id == person.id { balance += outstanding }
            if loan.borrower?.id == person.id { balance -= outstanding }
        }

        return balance
    }
}
