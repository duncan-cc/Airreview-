import Foundation
import SwiftData

@Model
final class Expense {
    var id: UUID = UUID()
    var amount: Double = 0
    var title: String = ""
    var date: Date = Date()
    var categoryRaw: String = ExpenseCategory.other.rawValue
    var createdAt: Date = Date()

    var paidBy: Person?

    @Relationship(deleteRule: .cascade, inverse: \ExpenseSplit.expense)
    var splits: [ExpenseSplit] = []

    var trip: Trip?

    var category: ExpenseCategory {
        get { ExpenseCategory(rawValue: categoryRaw) ?? .other }
        set { categoryRaw = newValue.rawValue }
    }

    init(amount: Double, title: String, date: Date = Date(), category: ExpenseCategory = .other, paidBy: Person) {
        self.amount = amount
        self.title = title
        self.date = date
        self.categoryRaw = category.rawValue
        self.paidBy = paidBy
    }
}

enum ExpenseCategory: String, CaseIterable {
    case food = "Food"
    case drinks = "Drinks"
    case accommodation = "Accommodation"
    case transport = "Transport"
    case activities = "Activities"
    case other = "Other"

    var icon: String {
        switch self {
        case .food: return "fork.knife"
        case .drinks: return "wineglass"
        case .accommodation: return "house"
        case .transport: return "car"
        case .activities: return "figure.hiking"
        case .other: return "tag"
        }
    }
}
