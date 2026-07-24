import Foundation
import SwiftData

@Model
final class Loan {
    var id: UUID = UUID()
    var amount: Double = 0
    var note: String = ""
    var date: Date = Date()

    var lender: Person?
    var borrower: Person?
    var trip: Trip?

    @Relationship(deleteRule: .cascade, inverse: \LoanRepayment.loan)
    var repayments: [LoanRepayment] = []

    var totalRepaid: Double {
        repayments.reduce(0) { $0 + $1.amount }
    }

    var outstanding: Double {
        max(0, amount - totalRepaid)
    }

    var isSettled: Bool {
        outstanding < 0.01
    }

    init(amount: Double, note: String = "", lender: Person, borrower: Person, date: Date = Date()) {
        self.amount = amount
        self.note = note
        self.lender = lender
        self.borrower = borrower
        self.date = date
    }
}
