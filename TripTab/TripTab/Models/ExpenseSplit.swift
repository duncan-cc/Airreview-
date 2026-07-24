import Foundation
import SwiftData

@Model
final class ExpenseSplit {
    var id: UUID = UUID()
    var amount: Double = 0

    var person: Person?
    var expense: Expense?

    init(person: Person, amount: Double) {
        self.person = person
        self.amount = amount
    }
}
