import SwiftUI

struct PersonBadge: View {
    let person: Person
    var size: CGFloat = 30

    var body: some View {
        ZStack {
            Circle()
                .fill(Color(hex: person.colorHex))
                .frame(width: size, height: size)
            Text(person.name.prefix(1).uppercased())
                .font(.system(size: size * 0.44, weight: .semibold))
                .foregroundStyle(.white)
        }
    }
}

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        var rgb: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&rgb)
        let r = Double((rgb >> 16) & 0xFF) / 255
        let g = Double((rgb >> 8) & 0xFF) / 255
        let b = Double(rgb & 0xFF) / 255
        self.init(red: r, green: g, blue: b)
    }
}
