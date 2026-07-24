import Foundation
import SwiftData

@Model
final class Trip {
    var id: UUID = UUID()
    var name: String = ""
    var currency: String = "GBP"
    var emoji: String = "✈️"
    var createdAt: Date = Date()
    var isArchived: Bool = false

    @Relationship(deleteRule: .cascade, inverse: \Person.trip)
    var members: [Person] = []

    @Relationship(deleteRule: .cascade, inverse: \Expense.trip)
    var expenses: [Expense] = []

    @Relationship(deleteRule: .cascade, inverse: \KittyTransaction.trip)
    var kittyTransactions: [KittyTransaction] = []

    @Relationship(deleteRule: .cascade, inverse: \Loan.trip)
    var loans: [Loan] = []

    init(name: String, currency: String = "GBP", emoji: String = "✈️") {
        self.name = name
        self.currency = currency
        self.emoji = emoji
    }
}
