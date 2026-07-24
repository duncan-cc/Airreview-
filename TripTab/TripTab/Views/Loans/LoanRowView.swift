import SwiftUI

struct LoanRowView: View {
    @Bindable var loan: Loan
    let currency: String
    @Environment(\.modelContext) private var modelContext
    @State private var showRepayment = false

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 10) {
                if let lender = loan.lender { PersonBadge(person: lender) }
                Image(systemName: "arrow.right")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                if let borrower = loan.borrower { PersonBadge(person: borrower) }

                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 4) {
                        Text(loan.lender?.name ?? "?")
                            .fontWeight(.medium)
                        Text("→")
                            .foregroundStyle(.secondary)
                        Text(loan.borrower?.name ?? "?")
                            .fontWeight(.medium)
                    }
                    .font(.subheadline)

                    if !loan.note.isEmpty {
                        Text(loan.note)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }

                Spacer()

                VStack(alignment: .trailing, spacing: 2) {
                    Text(loan.outstanding, format: .currency(code: currency))
                        .fontWeight(.semibold)
                        .foregroundStyle(loan.isSettled ? .secondary : .primary)
                    if loan.isSettled {
                        Text("Settled")
                            .font(.caption2)
                            .foregroundStyle(.green)
                    } else if loan.totalRepaid > 0 {
                        Text("of \(loan.amount, format: .currency(code: currency))")
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                    }
                }
            }

            if !loan.isSettled {
                Button { showRepayment = true } label: {
                    Text("Record repayment")
                        .font(.caption)
                        .foregroundStyle(.accent)
                }
            }
        }
        .padding(.vertical, 4)
        .sheet(isPresented: $showRepayment) {
            AddRepaymentView(loan: loan, currency: currency)
        }
    }
}
