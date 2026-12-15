#if DEBUG
import SwiftUI
import WebKit
import WidgetKit

/// Yalnızca test derlemesinde: "-widgetDemo" ile açılınca örnek bir cümleyi analiz ettirir,
/// widget'ın üç boyunu ekrandakiyle aynı kodla çizip Documents klasörüne PNG olarak kaydeder.
/// Bulut simülatöründe ana ekrana widget eklenemediği için widget'ı görmenin yolu bu.
enum WidgetPreviewRenderer {
    static func runIfRequested(webView: WKWebView?) {
        guard ProcessInfo.processInfo.arguments.contains("-widgetDemo") else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 8) {
            webView?.evaluateJavaScript("window.frekansWidgetDemo && window.frekansWidgetDemo()") { _, err in
                if let err { NSLog("frekans widgetDemo JS hatası: \(err)") }
            }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 16) { Task { @MainActor in renderAll() } }
    }

    @MainActor static func renderAll() {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let loaded = WidgetSnapshot.load()
        NSLog("frekans widgetDemo: veri \(loaded == nil ? "YOK" : "var"), görsel \(loaded?.1 == nil ? "YOK" : "var")")
        let sizes: [(WidgetFamily, CGSize, String)] = [
            (.systemSmall, CGSize(width: 170, height: 170), "kucuk"),
            (.systemMedium, CGSize(width: 364, height: 170), "orta"),
            (.systemLarge, CGSize(width: 364, height: 382), "buyuk"),
        ]
        for withData in [true, false] {
            for (family, size, name) in sizes {
                let view = FrekansWidgetView(snap: withData ? loaded?.0 : nil, art: withData ? loaded?.1 : nil, family: family)
                    .frame(width: size.width, height: size.height)
                    .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
                let r = ImageRenderer(content: view); r.scale = 3
                if let png = r.uiImage?.pngData() {
                    try? png.write(to: docs.appendingPathComponent("widget-\(withData ? "" : "bos-")\(name).png"))
                }
            }
        }
        NSLog("frekans widgetDemo: önizlemeler kaydedildi")
    }
}
#endif
