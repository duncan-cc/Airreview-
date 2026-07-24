import SwiftUI

struct TripRowView: View {
    let trip: Trip

    private var transfers: [Transfer] { SettlementCalculator.calculate(trip: trip) }
    private var isSettled: Bool { transfers.isEmpty }

    var body: some View {
        HStack(spacing: 12) {
            Text(trip.emoji)
                .font(.title)
                .frame(width: 48, height: 48)
                .background(Color(.systemGray6))
                .clipShape(RoundedRectangle(cornerRadius: 10))

            VStack(alignment: .leading, spacing: 3) {
                Text(trip.name)
                    .font(.headline)
                Text("\(trip.members.count) \(trip.members.count == 1 ? "person" : "people")")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            Spacer()

            if isSettled {
                Image(systemName: "checkmark.circle.fill")
                    .foregroundStyle(.green)
            } else {
                VStack(alignment: .trailing, spacing: 2) {
                    Text("\(transfers.count)")
                        .font(.headline)
                        .foregroundStyle(.orange)
                    Text(transfers.count == 1 ? "transfer" : "transfers")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
            }
        }
        .padding(.vertical, 4)
    }
}
