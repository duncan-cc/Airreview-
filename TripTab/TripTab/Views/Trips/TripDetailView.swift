import SwiftUI

struct TripDetailView: View {
    @Bindable var trip: Trip
    @Environment(\.modelContext) private var modelContext
    @State private var selectedTab = 0
    @State private var showAddMember = false

    var body: some View {
        TabView(selection: $selectedTab) {
            ExpenseListView(trip: trip)
                .tabItem { Label("Expenses", systemImage: "list.bullet.rectangle") }
                .tag(0)

            KittyView(trip: trip)
                .tabItem { Label("Kitty", systemImage: "basket") }
                .tag(1)

            LoanListView(trip: trip)
                .tabItem { Label("Loans", systemImage: "arrow.left.arrow.right") }
                .tag(2)

            SettleUpView(trip: trip)
                .tabItem { Label("Settle Up", systemImage: "checkmark.circle") }
                .tag(3)
        }
        .navigationTitle(trip.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Menu {
                    Button { showAddMember = true } label: {
                        Label("Add Member", systemImage: "person.badge.plus")
                    }
                    Divider()
                    Button(trip.isArchived ? "Unarchive" : "Archive Trip",
                           role: trip.isArchived ? nil : .destructive) {
                        trip.isArchived.toggle()
                    }
                } label: {
                    Image(systemName: "ellipsis.circle")
                }
            }
        }
        .sheet(isPresented: $showAddMember) {
            AddMemberView(trip: trip)
        }
    }
}
