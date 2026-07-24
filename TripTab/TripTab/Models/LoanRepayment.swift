import Foundation
import SwiftData

@Model
final class LoanRepayment {
    var id: UUID = UUID()
    var amount: Double = 0
    var date: Date = Date()

    var loan: Loan?

    init(amount: Double, date: Date = Date()) {
        self.amount = amount
        self.date = date
    }
}
