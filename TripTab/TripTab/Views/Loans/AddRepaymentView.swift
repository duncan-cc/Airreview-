import SwiftUI

struct AddRepaymentView: View {
    @Bindable var loan: Loan
    let currency: String
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var amount = ""
    @FocusState private var amountFocused: Bool

    private var parsedAmount: Double? { Double(amount) }
    private var isValid: Bool { (parsedAmount ?? 0) > 0 }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("0.00", text: $amount)
                        .font(.system(size: 40, weight: .bold))
                        .keyboardType(.decimalPad)
                        .focused($amountFocused)
                        .padding(.vertical, 6)
                }

                Section {
                    HStack {
                        Text("Outstanding")
                        Spacer()
                        Text(loan.outstanding, format: .currency(code: currency))
                            .foregroundStyle(.secondary)
                    }
                    Button("Pay full amount") {
                        amount = String(format: "%.2f", loan.outstanding)
                    }
                    .foregroundStyle(.accent)
                }

                if let lender = loan.lender, let borrower = loan.borrower {
                    Section(footer: Text("\(borrower.name) is repaying \(lender.name)")) {
                        EmptyView()
                    }
                }
            }
            .navigationTitle("Record Repayment")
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
        guard let amt = parsedAmount else { return }
        let repayment = LoanRepayment(amount: min(amt, loan.outstanding))
        modelContext.insert(repayment)
        loan.repayments.append(repayment)
        dismiss()
    }
}
