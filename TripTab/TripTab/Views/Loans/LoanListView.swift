import SwiftUI
import SwiftData

struct LoanListView: View {
    @Bindable var trip: Trip
    @Environment(\.modelContext) private var modelContext
    @State private var showAddLoan = false

    private var activeLoans: [Loan] { trip.loans.filter { !$0.isSettled } }
    private var settledLoans: [Loan] { trip.loans.filter { $0.isSettled } }

    var body: some View {
        NavigationStack {
            Group {
                if trip.loans.isEmpty {
                    ContentUnavailableView(
                        "No loans",
                        systemImage: "arrow.left.arrow.right",
                        description: Text("Track cash lent between members")
                    )
                } else {
                    List {
                        if !activeLoans.isEmpty {
                            Section("Outstanding") {
                                ForEach(activeLoans) { loan in
                                    LoanRowView(loan: loan, currency: trip.currency)
                                }
                            }
                        }
                        if !settledLoans.isEmpty {
                            Section("Settled") {
                                ForEach(settledLoans) { loan in
                                    LoanRowView(loan: loan, currency: trip.currency)
                                }
                            }
                        }
                    }
                }
            }
            .navigationTitle("Loans")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button { showAddLoan = true } label: {
                        Image(systemName: "plus")
                    }
                    .disabled(trip.members.count < 2)
                }
            }
            .sheet(isPresented: $showAddLoan) {
                AddLoanView(trip: trip)
            }
        }
    }
}
