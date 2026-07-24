import SwiftUI
import SwiftData

struct AddExpenseView: View {
    let trip: Trip
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var amount = ""
    @State private var title = ""
    @State private var date = Date()
    @State private var category = ExpenseCategory.other
    @State private var selectedPayer: Person?
    @State private var beneficiaryIDs: Set<UUID> = []
    @FocusState private var amountFocused: Bool

    private var parsedAmount: Double? { Double(amount) }

    private var perPersonShare: Double? {
        guard let amt = parsedAmount, !beneficiaryIDs.isEmpty else { return nil }
        return amt / Double(beneficiaryIDs.count)
    }

    private var isValid: Bool {
        guard let amt = parsedAmount, amt > 0,
              !title.trimmingCharacters(in: .whitespaces).isEmpty,
              selectedPayer != nil,
              !beneficiaryIDs.isEmpty else { return false }
        return true
    }

    var body: some View {
        NavigationStack {
            Form {
                // Amount — first thing, keyboard up immediately
                Section {
                    HStack(alignment: .firstTextBaseline, spacing: 4) {
                        Text(currencySymbol(for: trip.currency))
                            .font(.system(size: 28))
                            .foregroundStyle(.secondary)
                        TextField("0.00", text: $amount)
                            .font(.system(size: 40, weight: .bold))
                            .keyboardType(.decimalPad)
                            .focused($amountFocused)
                    }
                    .padding(.vertical, 6)
                }

                Section {
                    TextField("What was it for?", text: $title)
                    Picker("Category", selection: $category) {
                        ForEach(ExpenseCategory.allCases, id: \.self) { cat in
                            Label(cat.rawValue, systemImage: cat.icon).tag(cat)
                        }
                    }
                    DatePicker("Date", selection: $date, displayedComponents: .date)
                }

                Section("Paid by") {
                    ForEach(trip.members) { member in
                        SelectionRow(
                            person: member,
                            isSelected: selectedPayer?.id == member.id
                        ) { selectedPayer = member }
                    }
                }

                Section {
                    ForEach(trip.members) { member in
                        SelectionRow(
                            person: member,
                            isSelected: beneficiaryIDs.contains(member.id)
                        ) { toggle(member) }
                    }
                } header: {
                    HStack {
                        Text("Split between")
                        Spacer()
                        Button(beneficiaryIDs.count == trip.members.count ? "None" : "All") {
                            if beneficiaryIDs.count == trip.members.count {
                                beneficiaryIDs = []
                            } else {
                                beneficiaryIDs = Set(trip.members.map { $0.id })
                            }
                        }
                        .font(.caption)
                    }
                } footer: {
                    if let share = perPersonShare {
                        Text("Each person: \(share, format: .currency(code: trip.currency))")
                    }
                }
            }
            .navigationTitle("Add Expense")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") { save() }
                        .fontWeight(.semibold)
                        .disabled(!isValid)
                }
            }
            .onAppear {
                amountFocused = true
                beneficiaryIDs = Set(trip.members.map { $0.id })
                if trip.members.count == 1 { selectedPayer = trip.members.first }
            }
        }
    }

    private func toggle(_ person: Person) {
        if beneficiaryIDs.contains(person.id) {
            beneficiaryIDs.remove(person.id)
        } else {
            beneficiaryIDs.insert(person.id)
        }
    }

    private func save() {
        guard let amt = parsedAmount, let payer = selectedPayer else { return }

        let expense = Expense(
            amount: amt,
            title: title.trimmingCharacters(in: .whitespaces),
            date: date,
            category: category,
            paidBy: payer
        )
        modelContext.insert(expense)

        let beneficiaries = trip.members.filter { beneficiaryIDs.contains($0.id) }
        let share = amt / Double(beneficiaries.count)
        for person in beneficiaries {
            let split = ExpenseSplit(person: person, amount: share)
            modelContext.insert(split)
            expense.splits.append(split)
        }

        trip.expenses.append(expense)
        dismiss()
    }

    private func currencySymbol(for code: String) -> String {
        Locale.current.localizedCurrencySymbol(forCurrencyCode: code) ?? code
    }
}

private struct SelectionRow: View {
    let person: Person
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                PersonBadge(person: person)
                Text(person.name)
                    .foregroundStyle(.primary)
                Spacer()
                Image(systemName: isSelected ? "checkmark.circle.fill" : "circle")
                    .foregroundStyle(isSelected ? .accent : .tertiary)
                    .font(.title3)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}
