import SwiftUI
import SwiftData

struct KittyView: View {
    @Bindable var trip: Trip
    @Environment(\.modelContext) private var modelContext
    @State private var showAddContribution = false
    @State private var showAddSpend = false

    private var balance: Double {
        trip.kittyTransactions.reduce(0) { sum, t in
            t.type == .contribution ? sum + t.amount : sum - t.amount
        }
    }

    private var sortedTransactions: [KittyTransaction] {
        trip.kittyTransactions.sorted { $0.date > $1.date }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    VStack(spacing: 6) {
                        Text("Kitty Balance")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                        Text(balance, format: .currency(code: trip.currency))
                            .font(.system(size: 48, weight: .bold, design: .rounded))
                            .foregroundStyle(balance >= 0 ? .primary : .red)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                }
                .listRowBackground(Color.clear)

                Section {
                    Button { showAddContribution = true } label: {
                        Label("Add to Kitty", systemImage: "plus.circle.fill")
                            .foregroundStyle(.green)
                    }
                    Button { showAddSpend = true } label: {
                        Label("Spend from Kitty", systemImage: "minus.circle.fill")
                            .foregroundStyle(.orange)
                    }
                }

                if !trip.kittyTransactions.isEmpty {
                    Section("Transactions") {
                        ForEach(sortedTransactions) { transaction in
                            KittyRowView(transaction: transaction, currency: trip.currency)
                        }
                        .onDelete(perform: delete)
                    }
                }
            }
            .navigationTitle("Kitty")
            .navigationBarTitleDisplayMode(.inline)
            .sheet(isPresented: $showAddContribution) {
                AddKittyTransactionView(trip: trip, type: .contribution)
            }
            .sheet(isPresented: $showAddSpend) {
                AddKittyTransactionView(trip: trip, type: .spend)
            }
        }
    }

    private func delete(at offsets: IndexSet) {
        let sorted = sortedTransactions
        offsets.map { sorted[$0] }.forEach(modelContext.delete)
    }
}

struct KittyRowView: View {
    let transaction: KittyTransaction
    let currency: String

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: transaction.type == .contribution ? "arrow.down.circle.fill" : "arrow.up.circle.fill")
                .font(.title2)
                .foregroundStyle(transaction.type == .contribution ? .green : .orange)

            VStack(alignment: .leading, spacing: 3) {
                Text(transaction.title)
                    .font(.subheadline)
                    .fontWeight(.medium)
                if let contributor = transaction.contributor {
                    HStack(spacing: 4) {
                        PersonBadge(person: contributor, size: 16)
                        Text(contributor.name)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                } else {
                    Text("Split equally")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            Spacer()

            Text(transaction.amount, format: .currency(code: currency))
                .fontWeight(.semibold)
                .foregroundStyle(transaction.type == .contribution ? .green : .orange)
        }
        .padding(.vertical, 2)
    }
}
