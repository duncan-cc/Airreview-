import Foundation
import SwiftData

@Model
final class Person {
    var id: UUID = UUID()
    var name: String = ""
    var colorHex: String = "#4A90E2"
    var createdAt: Date = Date()

    var trip: Trip?

    init(name: String, colorHex: String) {
        self.name = name
        self.colorHex = colorHex
    }
}

enum PersonColor {
    static let palette: [String] = [
        "#FF6B6B", "#FF8E53", "#FFC94A", "#4ECB71",
        "#4A90E2", "#9B59B6", "#E91E63", "#00BCD4",
        "#FF5722", "#607D8B", "#27AE60", "#F39C12"
    ]
}
