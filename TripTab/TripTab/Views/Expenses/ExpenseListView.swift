import SwiftUI
import SwiftData

struct ExpenseListView: View {
    @Bindable var trip: Trip
    @Environment(\.modelContext) private var modelContext
    @State private var showAddExpense = false

    private var sortedExpenses: [Expense] {
        trip.expenses.sorted { $0.date > $1.date }
    }

    var body: some View {
        NavigationStack {
            Group {
                if trip.members.isEmpty {
                    ContentUnavailableView(
                        "Add members first",
                        systemImage: "person.2",
                        description: Text("Tap ··· at the top right to add people to the trip")
                    )
                } else if trip.expenses.isEmpty {
                    ContentUnavailableView(
                        "No expenses yet",
                        systemImage: "receipt",
                        description: Text("Tap + to log the first expense")
                    )
                } else {
                    List {
                        ForEach(sortedExpenses) { expense in
                            ExpenseRowView(expense: expense, currency: trip.currency)
                        }
                        .onDelete(perform: delete)
                    }
                }
            }
            .navigationTitle("Expenses")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button { showAddExpense = true } label: {
                        Image(systemName: "plus")
                    }
                    .disabled(trip.members.isEmpty)
                }
            }
            .sheet(isPresented: $showAddExpense) {
                AddExpenseView(trip: trip)
            }
        }
    }

    private func delete(at offsets: IndexSet) {
        let sorted = sortedExpenses
        offsets.map { sorted[$0] }.forEach(modelContext.delete)
    }
}
