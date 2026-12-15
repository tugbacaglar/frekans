import Foundation
import Capacitor
import WidgetKit

/// JavaScript'ten widget'a köprü: Capacitor.nativePromise("WidgetBridge", "save", {...})
/// Yazılan metin asla gelmez; yalnızca sonuç (frekans, seviye, sembol, duygu adları) ve kartın görseli.
@objc(WidgetBridgePlugin)
public class WidgetBridgePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WidgetBridgePlugin"
    public let jsName = "WidgetBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
    ]

    @objc func save(_ call: CAPPluginCall) {
        guard let dir = FrekansShared.directory, let jsonURL = FrekansShared.snapshotURL, let artURL = FrekansShared.artURL else {
            call.reject("Ortak klasöre erişilemedi"); return
        }
        guard let mid = call.getInt("mid") else { call.reject("mid eksik"); return }
        let snap = WidgetSnapshot(
            mid: mid,
            level: call.getString("level") ?? "",
            symbol: call.getString("symbol") ?? "",
            motto: call.getString("motto") ?? "",
            items: (call.getArray("items") as? [String]) ?? [],
            date: Date(timeIntervalSince1970: (call.getDouble("t") ?? Date().timeIntervalSince1970 * 1000) / 1000)
        )
        do {
            try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            if let b64 = call.getString("art"), let png = Data(base64Encoded: b64) { try png.write(to: artURL, options: .atomic) }
            let enc = JSONEncoder(); enc.dateEncodingStrategy = .millisecondsSince1970
            try enc.encode(snap).write(to: jsonURL, options: .atomic)
            WidgetCenter.shared.reloadAllTimelines()
            call.resolve(["ok": true])
        } catch {
            call.reject("Kaydedilemedi: \(error.localizedDescription)")
        }
    }

    @objc func clear(_ call: CAPPluginCall) {
        if let a = FrekansShared.snapshotURL { try? FileManager.default.removeItem(at: a) }
        if let b = FrekansShared.artURL { try? FileManager.default.removeItem(at: b) }
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }
}
