// Uygulama ile widget'ın ortak kodu: verinin nerede durduğu, nasıl okunduğu ve widget'ın görünümü.
// Bu dosya hem uygulama (App) hem widget (FrekansWidget) hedefine eklidir; uygulama aynı görünümü
// test derlemesinde görsel olarak kaydedebilsin diye (WidgetPreviewRenderer).
import Foundation
import SwiftUI
import UIKit
import WidgetKit

enum FrekansShared {
    static let appGroup = "group.com.tugbacaglar.frekans"

    /// Ortak klasör. Uygulama ve widget aynı App Group'a bağlı olduğunda ikisi de buraya erişir.
    /// İmzasız simülatör derlemesinde App Group yoktur; testler için uygulamanın kendi klasörüne düşer.
    static var directory: URL? {
        if let url = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup) { return url }
        #if DEBUG
        return FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?.appendingPathComponent("widget-fallback", isDirectory: true)
        #else
        return nil
        #endif
    }
    static var snapshotURL: URL? { directory?.appendingPathComponent("widget.json") }
    static var artURL: URL? { directory?.appendingPathComponent("widget-art.png") }
}

/// Widget'ın gösterdiği son ölçüm. Metnin kendisi asla buraya yazılmaz; yalnızca sonuç.
struct WidgetSnapshot: Codable {
    var mid: Int
    var level: String
    var symbol: String
    var motto: String
    var items: [String]
    var date: Date

    static func load() -> (WidgetSnapshot, UIImage?)? {
        guard let url = FrekansShared.snapshotURL, let data = try? Data(contentsOf: url) else { return nil }
        let dec = JSONDecoder(); dec.dateDecodingStrategy = .millisecondsSince1970
        guard let snap = try? dec.decode(WidgetSnapshot.self, from: data) else { return nil }
        let img = FrekansShared.artURL.flatMap { UIImage(contentsOfFile: $0.path) }
        return (snap, img)
    }

    var isToday: Bool { Calendar.current.isDateInToday(date) }
}

// MARK: - Görünüm

private let plum = Color(red: 0.16, green: 0.04, blue: 0.18)
private let pink = Color(red: 1.0, green: 0.31, blue: 0.56)

struct FrekansWidgetView: View {
    let snap: WidgetSnapshot?
    let art: UIImage?
    let family: WidgetFamily

    var body: some View {
        if let snap { filled(snap) } else { empty }
    }

    // Henüz ölçüm yokken: davet
    private var empty: some View {
        VStack(alignment: .leading, spacing: family == .systemSmall ? 6 : 10) {
            brand
            Spacer(minLength: 0)
            Wave().stroke(pink, style: StrokeStyle(lineWidth: 3.5, lineCap: .round))
                .frame(width: family == .systemSmall ? 56 : 72, height: family == .systemSmall ? 20 : 26)
                .shadow(color: pink.opacity(0.8), radius: 6)
            Text("Bugün nasıl hissediyorsun?")
                .font(.system(size: family == .systemSmall ? 17 : 21, weight: .bold))
                .foregroundStyle(.white).lineLimit(3).minimumScaleFactor(0.8)
            Text("Yazmak için dokun").font(.system(size: 12, weight: .medium)).foregroundStyle(.white.opacity(0.7))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .padding(16)
        .background(LinearGradient(colors: [Color(red: 0.35, green: 0.1, blue: 0.31), plum], startPoint: .top, endPoint: .bottom))
    }

    @ViewBuilder private func filled(_ s: WidgetSnapshot) -> some View {
        switch family {
        case .systemMedium: medium(s)
        case .systemLarge: large(s)
        default: small(s)
        }
    }

    private var brand: some View {
        (Text("frekans").foregroundColor(.white) + Text(".").foregroundColor(pink))
            .font(.system(size: 13, weight: .heavy))
    }

    private func artView(_ fade: Bool) -> some View {
        ZStack {
            if let art { Image(uiImage: art).resizable().scaledToFill() } else { plum }
            if fade {
                LinearGradient(colors: [.black.opacity(0.0), .black.opacity(0.15), .black.opacity(0.78)], startPoint: .top, endPoint: .bottom)
            }
        }
    }

    private func when(_ s: WidgetSnapshot) -> String { s.isToday ? "Bugün" : "Son ölçüm" }

    private func small(_ s: WidgetSnapshot) -> some View {
        ZStack(alignment: .bottomLeading) {
            artView(true)
            VStack(alignment: .leading, spacing: 0) {
                brand
                Spacer(minLength: 0)
                Text(s.symbol).font(.system(size: 12, weight: .semibold, design: .serif)).foregroundStyle(Color(red: 1, green: 0.89, blue: 0.67)).lineLimit(1).minimumScaleFactor(0.7)
                Text("\(s.mid)").font(.system(size: 40, weight: .heavy, design: .rounded)).foregroundStyle(.white).minimumScaleFactor(0.7)
                Text(s.isToday ? s.level : "Bugün nasılsın?").font(.system(size: 12, weight: .bold)).foregroundStyle(s.isToday ? pink : Color.white.opacity(0.8)).lineLimit(1)
            }
            .padding(14)
        }
    }

    private func medium(_ s: WidgetSnapshot) -> some View {
        HStack(spacing: 0) {
            artView(false).frame(maxWidth: .infinity).clipped()
            VStack(alignment: .leading, spacing: 4) {
                brand
                Spacer(minLength: 0)
                Text(s.symbol).font(.system(size: 17, weight: .semibold, design: .serif)).foregroundStyle(Color(red: 1, green: 0.89, blue: 0.67)).lineLimit(1).minimumScaleFactor(0.7)
                HStack(alignment: .firstTextBaseline, spacing: 6) {
                    Text("\(s.mid)").font(.system(size: 38, weight: .heavy, design: .rounded)).foregroundStyle(.white)
                    Text(s.level).font(.system(size: 13, weight: .bold)).foregroundStyle(pink).lineLimit(1)
                }
                Text(s.isToday ? s.motto : "\(when(s)): \(s.mid). Bugün nasıl hissediyorsun?")
                    .font(.system(size: 11, weight: .medium)).foregroundStyle(.white.opacity(0.75)).lineLimit(2)
            }
            .padding(14)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .background(plum)
        }
    }

    private func large(_ s: WidgetSnapshot) -> some View {
        ZStack(alignment: .bottomLeading) {
            artView(true)
            VStack(alignment: .leading, spacing: 6) {
                brand
                Spacer(minLength: 0)
                Text(s.symbol).font(.system(size: 26, weight: .semibold, design: .serif)).foregroundStyle(.white)
                Text(s.motto).font(.system(size: 14, weight: .regular, design: .serif).italic()).foregroundStyle(.white.opacity(0.88)).lineLimit(2)
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text("\(s.mid)").font(.system(size: 46, weight: .heavy, design: .rounded)).foregroundStyle(.white)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(s.level).font(.system(size: 15, weight: .bold)).foregroundStyle(pink)
                        Text(s.isToday ? s.items.prefix(3).joined(separator: " · ") : "Son ölçüm · bugün nasılsın?")
                            .font(.system(size: 11, weight: .medium)).foregroundStyle(.white.opacity(0.7)).lineLimit(1)
                    }
                }
            }
            .padding(18)
        }
    }
}

/// Sitenin dalga logosu
struct Wave: Shape {
    func path(in r: CGRect) -> Path {
        var p = Path(); let w = r.width, h = r.height, y = r.midY
        p.move(to: CGPoint(x: r.minX, y: y + h * 0.1))
        p.addCurve(to: CGPoint(x: r.minX + w * 0.3, y: y - h * 0.4), control1: CGPoint(x: r.minX + w * 0.15, y: y + h * 0.1), control2: CGPoint(x: r.minX + w * 0.15, y: y - h * 0.4))
        p.addCurve(to: CGPoint(x: r.minX + w * 0.7, y: y + h * 0.4), control1: CGPoint(x: r.minX + w * 0.45, y: y - h * 0.4), control2: CGPoint(x: r.minX + w * 0.55, y: y + h * 0.4))
        p.addCurve(to: CGPoint(x: r.maxX, y: y - h * 0.1), control1: CGPoint(x: r.minX + w * 0.85, y: y + h * 0.4), control2: CGPoint(x: r.minX + w * 0.85, y: y - h * 0.1))
        return p
    }
}
