import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        FrekansBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Uygulamaya özel eklentileri (widget köprüsü) Capacitor'a tanıtır.
class FrekansBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(WidgetBridgePlugin())
        #if DEBUG
        WidgetPreviewRenderer.runIfRequested(webView: webView)
        StoreShots.runIfRequested(webView: webView)
        #endif
    }
}
