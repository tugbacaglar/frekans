import WidgetKit
import SwiftUI

struct FrekansEntry: TimelineEntry {
    let date: Date
    let snap: WidgetSnapshot?
    let art: UIImage?
}

struct FrekansProvider: TimelineProvider {
    func placeholder(in context: Context) -> FrekansEntry { FrekansEntry(date: Date(), snap: nil, art: nil) }

    func getSnapshot(in context: Context, completion: @escaping (FrekansEntry) -> Void) {
        let loaded = WidgetSnapshot.load()
        completion(FrekansEntry(date: Date(), snap: loaded?.0, art: loaded?.1))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<FrekansEntry>) -> Void) {
        let loaded = WidgetSnapshot.load()
        let entry = FrekansEntry(date: Date(), snap: loaded?.0, art: loaded?.1)
        // Gece yarısı "Bugün" yazısı "Son ölçüm"e dönsün diye yenile; yeni ölçümde uygulama zaten yeniletir.
        let midnight = Calendar.current.startOfDay(for: Date().addingTimeInterval(86400)).addingTimeInterval(60)
        completion(Timeline(entries: [entry], policy: .after(midnight)))
    }
}

struct FrekansWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    let entry: FrekansEntry
    var body: some View {
        FrekansWidgetView(snap: entry.snap, art: entry.art, family: family)
            .containerBackground(for: .widget) { Color(red: 0.16, green: 0.04, blue: 0.18) }
    }
}

struct FrekansWidget: Widget {
    let kind = "FrekansWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: FrekansProvider()) { entry in
            FrekansWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Aura kartın")
        .description("Günün frekansı ve kadim sembolün ana ekranında.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
        .contentMarginsDisabled()
    }
}

@main
struct FrekansWidgetBundle: WidgetBundle {
    var body: some Widget { FrekansWidget() }
}
