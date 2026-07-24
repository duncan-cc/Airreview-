import SwiftUI
import SwiftData

struct AddMemberView: View {
    let trip: Trip
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    @State private var name = ""
    @State private var selectedColor = PersonColor.palette[0]
    @FocusState private var nameFocused: Bool

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    HStack(spacing: 14) {
                        ZStack {
                            Circle()
                                .fill(Color(hex: selectedColor))
                                .frame(width: 52, height: 52)
                            Text(name.prefix(1).uppercased())
                                .font(.title2)
                                .fontWeight(.bold)
                                .foregroundStyle(.white)
                        }
                        TextField("Name", text: $name)
                            .font(.title3)
                            .focused($nameFocused)
                    }
                    .padding(.vertical, 4)
                }

                Section("Colour") {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 6), spacing: 10) {
                        ForEach(PersonColor.palette, id: \.self) { color in
                            Button { selectedColor = color } label: {
                                Circle()
                                    .fill(Color(hex: color))
                                    .frame(width: 38, height: 38)
                                    .overlay {
                                        if selectedColor == color {
                                            Image(systemName: "checkmark")
                                                .foregroundStyle(.white)
                                                .fontWeight(.bold)
                                                .font(.callout)
                                        }
                                    }
                            }
                        }
                    }
                    .padding(.vertical, 6)
                }

                if !trip.members.isEmpty {
                    Section("Already in this trip") {
                        ForEach(trip.members) { member in
                            HStack(spacing: 10) {
                                PersonBadge(person: member)
                                Text(member.name)
                            }
                        }
                    }
                }
            }
            .navigationTitle("Add Member")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") { addMember() }
                        .fontWeight(.semibold)
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear { nameFocused = true }
        }
    }

    private func addMember() {
        let person = Person(name: name.trimmingCharacters(in: .whitespaces), colorHex: selectedColor)
        modelContext.insert(person)
        trip.members.append(person)
        name = ""
        nameFocused = true
    }
}
