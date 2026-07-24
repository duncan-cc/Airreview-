import SwiftUI
import SwiftData

struct ContentView: View {
    @Query(sort: \Trip.createdAt, order: .reverse) private var trips: [Trip]
    @Environment(\.modelContext) private var modelContext
    @State private var showNewTrip = false

    private var activeTrips: [Trip] { trips.filter { !$0.isArchived } }
    private var archivedTrips: [Trip] { trips.filter { $0.isArchived } }

    var body: some View {
        NavigationStack {
            Group {
                if trips.isEmpty {
                    emptyState
                } else {
                    tripList
                }
            }
            .navigationTitle("TripTab")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button { showNewTrip = true } label: {
                        Image(systemName: "plus")
                    }
                }
            }
            .sheet(isPresented: $showNewTrip) {
                NewTripView()
            }
        }
    }

    private var tripList: some View {
        List {
            if !activeTrips.isEmpty {
                Section("Active") {
                    ForEach(activeTrips) { trip in
                        NavigationLink(destination: TripDetailView(trip: trip)) {
                            TripRowView(trip: trip)
                        }
                    }
                    .onDelete { offsets in
                        offsets.map { activeTrips[$0] }.forEach(modelContext.delete)
                    }
                }
            }
            if !archivedTrips.isEmpty {
                Section("Archived") {
                    ForEach(archivedTrips) { trip in
                        NavigationLink(destination: TripDetailView(trip: trip)) {
                            TripRowView(trip: trip)
                        }
                    }
                    .onDelete { offsets in
                        offsets.map { archivedTrips[$0] }.forEach(modelContext.delete)
                    }
                }
            }
        }
    }

    private var emptyState: some View {
        VStack(spacing: 20) {
            Image(systemName: "airplane.circle")
                .font(.system(size: 72))
                .foregroundStyle(.tertiary)
            Text("No trips yet")
                .font(.title2)
                .fontWeight(.semibold)
            Text("Create a trip, add your friends,\nand start tracking expenses.")
                .multilineTextAlignment(.center)
                .foregroundStyle(.secondary)
            Button("Create First Trip") { showNewTrip = true }
                .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}
