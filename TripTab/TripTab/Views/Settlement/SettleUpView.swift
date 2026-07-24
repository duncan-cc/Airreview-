import SwiftUI

struct SettleUpView: View {
    @Bindable var trip: Trip

    private var transfers: [Transfer] { SettlementCalculator.calculate(trip: trip) }

    var body: some View {
        NavigationStack {
            List {
                if trip.members.isEmpty {
                    ContentUnavailableView(
                        "No members yet",
                        systemImage: "person.2",
                        description: Text("Add members to the trip to see who owes what")
                    )
                } else {
                    Section("Balances") {
                        ForEach(trip.members) { member in
                            BalanceRowView(member: member, trip: trip)
                        }
                    }

                    if transfers.isEmpty {
                        Section {
                            HStack {
                                Spacer()
                                VStack(spacing: 12) {
                                    Image(systemName: "checkmark.circle.fill")
                                        .font(.system(size: 52))
                                        .foregroundStyle(.green)
                                    Text("All settled up!")
                                        .font(.title3)
                                        .fontWeight(.semibold)
                                }
                                .padding(.vertical, 24)
                                Spacer()
                            }
                        }
                        .listRowBackground(Color.clear)
                    } else {
                        Section("What needs to happen") {
                            ForEach(transfers) { transfer in
                                TransferRowView(transfer: transfer, currency: trip.currency)
                            }
                        }
                    }
                }
            }
            .navigationTitle("Settle Up")
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}

private struct BalanceRowView: View {
    let member: Person
    let trip: Trip

    private var balance: Double { SettlementCalculator.netBalance(for: member, in: trip) }

    var body: some View {
        HStack(spacing: 12) {
            PersonBadge(person: member)
            Text(member.name)
            Spacer()
            VStack(alignment: .trailing, spacing: 2) {
                Text(abs(balance), format: .currency(code: trip.currency))
                    .fontWeight(.semibold)
                    .foregroundStyle(balance > 0.01 ? .green : balance < -0.01 ? .red : .secondary)
                Text(balance > 0.01 ? "is owed" : balance < -0.01 ? "owes" : "settled")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

private struct TransferRowView: View {
    let transfer: Transfer
    let currency: String

    var body: some View {
        HStack(spacing: 12) {
            PersonBadge(person: transfer.from)
            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 4) {
                    Text(transfer.from.name).fontWeight(.medium)
                    Text("pays").foregroundStyle(.secondary)
                    Text(transfer.to.name).fontWeight(.medium)
                }
                .font(.subheadline)
                Text(transfer.amount, format: .currency(code: currency))
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            PersonBadge(person: transfer.to)
        }
    }
}
