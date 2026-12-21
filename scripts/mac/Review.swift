import AppKit

// Local presentation process. It has no store, project access or agent connection.
struct Panel: Decodable {
    let title: String
    let message: String
    let action: String
    let items: [String]?
    let text: String?
    let copy: Bool?
}

func reviewText(_ value: String) -> NSScrollView {
    let bounds = NSRect(x: 0, y: 0, width: 530, height: value.count < 160 ? 98 : 320)
    let scroll = NSScrollView(frame: bounds)
    scroll.borderType = .bezelBorder
    scroll.hasVerticalScroller = true
    let view = NSTextView(frame: NSRect(origin: .zero, size: scroll.contentSize))
    view.isEditable = false
    view.isSelectable = true
    view.isRichText = false
    view.allowsUndo = false
    view.font = NSFont.systemFont(ofSize: 14)
    view.isVerticallyResizable = true
    view.textContainerInset = NSSize(width: 8, height: 8)
    view.textContainer?.widthTracksTextView = true
    view.string = value
    scroll.documentView = view
    return scroll
}

func show(_ panel: Panel) -> String {
    let app = NSApplication.shared
    let alert = NSAlert()
    alert.icon = app.applicationIconImage
    alert.messageText = panel.title
    alert.informativeText = panel.message
    alert.addButton(withTitle: "Cancel")
    alert.addButton(withTitle: panel.action).keyEquivalent = ""
    let picker = NSPopUpButton(frame: NSRect(x: 0, y: 0, width: 530, height: 30))
    if let items = panel.items {
        let titles = ["Select a task…"] + items
        picker.addItems(withTitles: titles)
        guard picker.itemTitles == titles else { return "cancel" }
        alert.accessoryView = picker
    } else if let text = panel.text {
        alert.accessoryView = reviewText(text)
    }
    alert.window.title = "Project Memory Review"
    // Keep the review visible while the user switches to the chat to compare it.
    alert.window.level = .floating
    alert.window.hidesOnDeactivate = false
    app.activate(ignoringOtherApps: true)
    guard alert.runModal() == .alertSecondButtonReturn, getppid() > 1 else { return "cancel" }
    if panel.items != nil {
        let index = picker.indexOfSelectedItem
        return index > 0 ? String(index - 1) : "cancel"
    }
    if panel.copy == true, let text = panel.text {
        let board = NSPasteboard.general
        board.prepareForNewContents(with: .currentHostOnly)
        guard board.setString(text, forType: .string) else { exit(1) }
    }
    return "0"
}

let data = FileHandle.standardInput.readDataToEndOfFile()
guard let panel = try? JSONDecoder().decode(Panel.self, from: data) else { exit(1) }
let app = NSApplication.shared
if let url = Bundle.main.url(forResource: "ProjectMemoryReview", withExtension: "icns"),
   let icon = NSImage(contentsOf: url) {
    app.applicationIconImage = icon
}
app.setActivationPolicy(.regular)
DispatchQueue.main.async {
    let response = show(panel)
    try? FileHandle.standardOutput.write(contentsOf: Data((response + "\n").utf8))
    exit(0)
}
app.run()
