import Foundation
import SwiftData

@Model
final class KittyTransaction {
    var id: UUID = UUID()
    var amount: Double = 0
    var title: String = ""
    var date: Date = Date()
    var typeRaw: String = KittyTransactionType.contribution.rawValue

    var contributor: Person?
    var trip: Trip?

    var type: KittyTransactionType {
        get { KittyTransactionType(rawValue: typeRaw) ?? .contribution }
        set { typeRaw = newValue.rawValue }
    }

    init(amount: Double, title: String, type: KittyTransactionType, contributor: Person? = nil, date: Date = Date()) {
        self.amount = amount
        self.title = title
        self.typeRaw = type.rawValue
        self.contributor = contributor
        self.date = date
    }
}

enum KittyTransactionType: String {
    case contribution = "contribution"
    case spend = "spend"
}
