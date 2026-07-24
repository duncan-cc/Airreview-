import SwiftUI

struct AddKittyTransactionView: View {
    let trip: Trip
    let type: KittyTransactionType
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var amount = ""
    @State private var title = ""
    @State private var selectedContributor: Person?
    @FocusState private var amountFocused: Bool

    private var isValid: Bool {
        guard let amt = Double(amount), amt > 0,
              !title.trimmingCharacters(in: .whitespaces).isEmpty else { return false }
        if type == .contribution && selectedContributor == nil { return false }
        return true
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    HStack(alignment: .firstTextBaseline, spacing: 4) {
                        Text(type == .contribution ? "+" : "−")
                            .font(.system(size: 32, weight: .bold))
                            .foregroundStyle(type == .contribution ? .green : .orange)
                        TextField("0.00", text: $amount)
                            .font(.system(size: 40, weight: .bold))
                            .keyboardType(.decimalPad)
                            .focused($amountFocused)
                    }
                    .padding(.vertical, 6)
                }

                Section {
                    TextField(type == .contribution ? "Who put money in?" : "What was it spent on?", text: $title)
                }

                if type == .contribution {
                    Section("Who contributed?") {
                        ForEach(trip.members) { member in
                            Button {
                                selectedContributor = member
                            } label: {
                                HStack(spacing: 12) {
                                    PersonBadge(person: member)
                                    Text(member.name)
                                        .foregroundStyle(.primary)
                                    Spacer()
                                    Image(systemName: selectedContributor?.id == member.id ? "checkmark.circle.fill" : "circle")
                                        .foregroundStyle(selectedContributor?.id == member.id ? .accent : .tertiary)
                                        .font(.title3)
                                }
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                } else {
                    Section(footer: Text("Spend will be divided equally among all \(trip.members.count) members")) {
                        EmptyView()
                    }
                }
            }
            .navigationTitle(type == .contribution ? "Add to Kitty" : "Spend from Kitty")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { save() }
                        .fontWeight(.semibold)
                        .disabled(!isValid)
                }
            }
            .onAppear { amountFocused = true }
        }
    }

    private func save() {
        guard let amt = Double(amount) else { return }
        let transaction = KittyTransaction(
            amount: amt,
            title: title.trimmingCharacters(in: .whitespaces),
            type: type,
            contributor: type == .contribution ? selectedContributor : nil
        )
        modelContext.insert(transaction)
        trip.kittyTransactions.append(transaction)
        dismiss()
    }
}
