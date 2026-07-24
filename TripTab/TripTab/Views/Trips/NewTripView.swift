import SwiftUI
import SwiftData

struct NewTripView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var name = ""
    @State private var emoji = "✈️"
    @State private var currency = "GBP"
    @State private var showEmojiPicker = false

    private let currencies = ["GBP", "EUR", "USD", "AUD", "CAD", "CHF", "NOK", "SEK"]
    private let emojiOptions = ["✈️", "🏖️", "⛷️", "🏔️", "🚗", "🚢", "🎉", "🌍", "🏕️", "🎭", "🍹", "🎿"]

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    HStack(spacing: 14) {
                        Button { showEmojiPicker.toggle() } label: {
                            Text(emoji)
                                .font(.largeTitle)
                                .frame(width: 56, height: 56)
                                .background(Color(.systemGray6))
                                .clipShape(RoundedRectangle(cornerRadius: 12))
                        }
                        TextField("Trip name", text: $name)
                            .font(.title3)
                    }
                    .padding(.vertical, 4)

                    if showEmojiPicker {
                        LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 6), spacing: 8) {
                            ForEach(emojiOptions, id: \.self) { option in
                                Button { emoji = option; showEmojiPicker = false } label: {
                                    Text(option)
                                        .font(.title2)
                                        .padding(6)
                                        .background(emoji == option ? Color.accentColor.opacity(0.2) : Color.clear)
                                        .clipShape(RoundedRectangle(cornerRadius: 8))
                                }
                            }
                        }
                        .padding(.vertical, 4)
                    }
                }

                Section("Currency") {
                    Picker("Currency", selection: $currency) {
                        ForEach(currencies, id: \.self) { c in Text(c).tag(c) }
                    }
                    .pickerStyle(.wheel)
                    .frame(height: 100)
                }
            }
            .navigationTitle("New Trip")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Create") { save() }
                        .fontWeight(.semibold)
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
    }

    private func save() {
        let trip = Trip(name: name.trimmingCharacters(in: .whitespaces), currency: currency, emoji: emoji)
        modelContext.insert(trip)
        dismiss()
    }
}
