import SwiftUI

struct AddLoanView: View {
    let trip: Trip
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var amount = ""
    @State private var note = ""
    @State private var lender: Person?
    @State private var borrower: Person?
    @FocusState private var amountFocused: Bool

    private var isValid: Bool {
        guard let amt = Double(amount), amt > 0,
              lender != nil, borrower != nil,
              lender?.id != borrower?.id else { return false }
        return true
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("0.00", text: $amount)
                        .font(.system(size: 40, weight: .bold))
                        .keyboardType(.decimalPad)
                        .focused($amountFocused)
                        .padding(.vertical, 6)
                    TextField("Note (optional)", text: $note)
                }

                Section("Who lent the money?") {
                    ForEach(trip.members) { member in
                        personRow(member, selected: lender?.id == member.id) {
                            lender = member
                            if borrower?.id == member.id { borrower = nil }
                        }
                    }
                }

                Section("Who borrowed it?") {
                    ForEach(trip.members.filter { $0.id != lender?.id }) { member in
                        personRow(member, selected: borrower?.id == member.id) {
                            borrower = member
                        }
                    }
                }
            }
            .navigationTitle("New Loan")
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

    private func personRow(_ person: Person, selected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 12) {
                PersonBadge(person: person)
                Text(person.name).foregroundStyle(.primary)
                Spacer()
                Image(systemName: selected ? "checkmark.circle.fill" : "circle")
                    .foregroundStyle(selected ? .accent : .tertiary)
                    .font(.title3)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    private func save() {
        guard let amt = Double(amount),
              let lenderPerson = lender,
              let borrowerPerson = borrower else { return }
        let loan = Loan(amount: amt, note: note, lender: lenderPerson, borrower: borrowerPerson)
        modelContext.insert(loan)
        trip.loans.append(loan)
        dismiss()
    }
}
