import SwiftUI
import SwiftData

@main
struct TripTabApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .modelContainer(for: [
            Trip.self,
            Person.self,
            Expense.self,
            ExpenseSplit.self,
            KittyTransaction.self,
            Loan.self,
            LoanRepayment.self
        ])
    }
}
