#if DEBUG
import Foundation
import WebKit

/// Yalnızca test derlemesi: "-storeShots" ile açılınca App Store ekran görüntüleri için ekranları sırayla gösterir.
/// Ekran görüntülerini Codemagic betiği aynı zamanlamayla alır (codemagic.yaml: app-store-ekranlari).
enum StoreShots {
    static let start: Double = 10, gap: Double = 8
    static func runIfRequested(webView: WKWebView?) {
        guard ProcessInfo.processInfo.arguments.contains("-storeShots") else { return }
        for step in 0..<5 {
            DispatchQueue.main.asyncAfter(deadline: .now() + start + Double(step) * gap) {
                webView?.evaluateJavaScript("window.frekansStoreShot && window.frekansStoreShot(\(step))") { _, err in
                    if let err { NSLog("frekans storeShots \(step) JS hatası: \(err)") } else { NSLog("frekans storeShots adım \(step)") }
                }
            }
        }
    }
}
#endif
